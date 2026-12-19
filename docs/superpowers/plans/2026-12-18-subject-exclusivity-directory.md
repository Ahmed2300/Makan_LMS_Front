# Subject Exclusivity in Teacher Directory (`BR-DIR-EXCL`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enforce subject exclusivity (`BR-DIR-EXCL`) across the Teacher Directory, Landing Page directory preview, and public teacher profile pages so that logged-in Students and Parents never see competing teachers who teach the same subject(s) as their linked/referring teacher(s), while still seeing their own teacher(s) and teachers of other subjects.

**Architecture:** Resolve an `ExclusivityContext` (`ownTeacherIds`, `lockedSubjectIds`, `lockedSpecialties`) server-side in Laravel from the optionally authenticated `Student` or `ParentGuardian` on `/api/v1/directory/teachers` and `/api/v1/directory/teachers/{identifier}`. Apply an Eloquent exclusion scope that keeps `teachers.id IN ownTeacherIds` while hiding any other teacher whose `subjects` (or fallback `specialty`) overlap with the locked subjects. Preserve `?ref=TEACHER_CODE` across Parent registration (`parents.account_settings.origin_teacher_id`) so under-16 referrals redirected to `/parent/register?ref=...` are protected immediately, even before and after child creation. Update the Next.js directory, landing preview, and profile views to prevent cross-user caching, surface an «مدرّسك الحالي» / «مدرّس أبنائك» badge on own teachers, and render a calm notice if a blocked competitor URL is opened directly.

**Tech Stack:** Laravel 13 (Modular Monolith, Eloquent, PHPUnit 12) + Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4).

## Global Constraints

- Server-side enforcement in Laravel is the single source of truth (never filter competitors only in the browser).
- No destructive schema migrations required (`students.origin_teacher_id`, `parent_student_links`, `teacher_subjects`, and `parents.account_settings` JSON already exist).
- Student's / Parent's **own** linked teacher(s) MUST remain visible in the directory and accessible at `/teachers/{code}`.
- Any **other** teacher who teaches at least one subject in `lockedSubjectIds` (including multi-subject teachers who teach `[English, French]` when `English` is locked) MUST be excluded.
- Set `Vary: Authorization` (and `Cache-Control: private, no-store` when authenticated) on `/api/v1/directory/*` responses so Cloudflare CDN and browser cache never leak unfiltered guest results to authenticated students/parents.

## Review Focus

- **Multi-subject competitor:** Teacher A teaches English; Teacher B teaches English + French. Student referred by Teacher A must NOT see Teacher B anywhere in `/directory/teachers` or `/directory/teachers/{B}`.
- **Parent with multiple children across subjects:** Child 1 has English Teacher A; Child 2 has Math Teacher C. Parent must see Teacher A, Teacher C, and teachers of Science/Arabic/etc., while ALL other English and Math teachers are hidden.
- **Under-16 referral redirect (`/student/register?ref=MK-T001` → `/parent/register?ref=MK-T001`):** Parent registers via teacher link before creating a child — `origin_teacher_id` stored in `parents.account_settings` immediately locks that teacher's subjects for the parent and automatically propagates to the first child created without a separate referral code.
- **Teacher with `specialty` text but empty `teacher_subjects` pivot:** Fallback matching on normalized `specialty` prevents competitors without pivot rows from slipping through.
- **Revoked parent-student link:** If a `parent_student_links` record is `REVOKED` (`status != ACTIVE` or `revoked_at IS NOT NULL`) or the child is soft-deleted, its teacher's subjects are no longer locked for that parent.

---

### Task 1: Backend — Preserve Teacher Referral on Parent Registration & Child Creation

**Files:**
- Modify: `Back/Modules/Auth/app/Http/Requests/RegisterParentRequest.php`
- Modify: `Back/Modules/Auth/app/Services/ParentAuthService.php`
- Modify: `Back/Modules/StudentsAndParents/app/Services/ParentStudentService.php`

- [ ] **Step 1: Accept optional `referral_code` in `RegisterParentRequest`**
  Add `'referral_code' => ['sometimes', 'nullable', 'string', 'max:40']`.

- [ ] **Step 2: Resolve teacher referral in `ParentAuthService::register`**
  When `referral_code` is non-empty, validate via `$this->codes->validateReferralCode(...)` (`type === 'teacher'`), load the `Teacher`, and merge `'origin_teacher_id' => $teacher->id` and `'origin_teacher_code' => $teacher->teacher_code` into `parents.account_settings`.

- [ ] **Step 3: Inherit parent's `origin_teacher_id` in `ParentStudentService::createChildStudent`**
  When creating a child without an explicit `referral_code`, check `$parent->account_settings['origin_teacher_id'] ?? null` and assign it as the child's `origin_teacher_id` (and generate teacher-prefixed student code if applicable).

---

### Task 2: Backend — Subject Exclusivity Resolver & Repository Scope (`BR-DIR-EXCL`)

**Files:**
- Create: `Back/Modules/Teachers/app/Services/DirectoryExclusivityResolver.php`
- Modify: `Back/Modules/Teachers/app/Repositories/Contracts/TeacherRepositoryInterface.php`
- Modify: `Back/Modules/Teachers/app/Repositories/Eloquent/EloquentTeacherRepository.php`
- Modify: `Back/Modules/Teachers/app/Services/TeacherProfileService.php`
- Modify: `Back/Modules/Teachers/app/Http/Controllers/TeacherDirectoryController.php`
- Modify: `Back/Modules/Teachers/app/Http/Resources/TeacherDirectoryResource.php`

- [ ] **Step 1: Build `DirectoryExclusivityResolver::resolve(?Authenticatable $viewer)`**
  Returns value array `{ own_teacher_ids: string[], locked_subject_ids: string[], locked_specialties: string[] }`:
  - `null` / `Admin` / `Agent` / `Teacher` → empty arrays (no restriction).
  - `Student` → `own_teacher_ids = array_filter([$viewer->origin_teacher_id])`.
  - `ParentGuardian` → active linked children's `origin_teacher_id` (`parent_student_links.status = 'ACTIVE'`, `revoked_at IS NULL`, `students.deleted_at IS NULL`) unioned with `$viewer->account_settings['origin_teacher_id'] ?? null`.
  - Query `teacher_subjects` for `own_teacher_ids` to collect `locked_subject_ids`, and collect normalized non-empty `teachers.specialty` + `subjects.name_ar` into `locked_specialties`.

- [ ] **Step 2: Apply exclusivity constraint in `EloquentTeacherRepository`**
  Update `paginatePublicVisible(array $filters, int $perPage = 15, array $exclusivity = [])` and `findPublicVisibleByIdentifier(string $identifier, array $exclusivity = [])`:
  When `locked_subject_ids` or `locked_specialties` is non-empty, constrain query with:
  ```php
  $q->where(function ($sub) use ($ownTeacherIds, $lockedSubjectIds, $lockedSpecialties) {
      if ($ownTeacherIds !== []) {
          $sub->whereIn('teachers.id', $ownTeacherIds);
      }
      $sub->orWhere(function ($other) use ($ownTeacherIds, $lockedSubjectIds, $lockedSpecialties) {
          if ($ownTeacherIds !== []) {
              $other->whereNotIn('teachers.id', $ownTeacherIds);
          }
          if ($lockedSubjectIds !== []) {
              $other->whereDoesntHave('subjects', fn ($sq) => $sq->whereIn('subjects.id', $lockedSubjectIds));
          }
          if ($lockedSpecialties !== []) {
              $other->where(function ($sp) use ($lockedSpecialties) {
                  $sp->whereNull('teachers.specialty')
                     ->orWhereNotIn(DB::raw('LOWER(TRIM(teachers.specialty))'), $lockedSpecialties);
              });
          }
      });
  });
  ```

- [ ] **Step 3: Expose `is_assigned_teacher`, `meta.locked_subject_ids`, and cache-safety headers**
  - In `TeacherDirectoryResource`, add `'is_assigned_teacher' => in_array($this->id, $ownTeacherIds, true)` when viewer is `Student` or `ParentGuardian`.
  - In `TeacherDirectoryController::index`, include `'locked_subject_ids' => $exclusivity['locked_subject_ids']` in `meta`.
  - In `TeacherDirectoryController::show`, if the teacher exists publicly without exclusivity but is hidden by exclusivity, return `403` with `error_code: 'SUBJECT_EXCLUSIVE_RESTRICTED'` and Arabic message `هذا المدرس غير متاح ضمن دليل المواد المرتبطة بحسابك الحالي.`.
  - Attach `Vary: Authorization` header (and `Cache-Control: private, no-store` when `$request->user()` is non-null) on `index` and `show`.

- [ ] **Step 4: Write Feature Tests (`Back/tests/Feature/Teachers/DirectorySubjectExclusivityTest.php`)**
  Test all 7 cases:
  1. Referred student sees own English teacher + Math teacher, does NOT see other English teachers or English+French multi-subject teacher.
  2. Referred student opening competitor English teacher `/api/v1/directory/teachers/{code}` gets `403 SUBJECT_EXCLUSIVE_RESTRICTED`, while own teacher returns `200` with `is_assigned_teacher = true`.
  3. Direct student (no `origin_teacher_id`) sees all active public teachers.
  4. Parent with 2 linked children (English + Math) sees both own teachers + Science teacher, and sees zero competing English or Math teachers.
  5. Parent whose link to a child is revoked regains visibility of that subject's teachers.
  6. Parent registering with `referral_code` (`?ref=MK-T001`) immediately has exclusivity enforced and child created afterwards inherits `origin_teacher_id`.
  7. Guest, Teacher, Agent, and Admin see all active public teachers + `Vary: Authorization` header is present.

---

### Task 3: Frontend — Pass Parent `?ref=`, Prevent Stale Cache, and Enhance Directory/Profile UX

**Files:**
- Modify: `Front/src/components/auth/ParentRegisterWizard.tsx`
- Modify: `Front/src/lib/api/types.ts`
- Modify: `Front/src/lib/api/teachers.ts`
- Modify: `Front/src/app/teachers/page.tsx`
- Modify: `Front/src/components/teacher/LiveTeacherPublicProfile.tsx`

- [ ] **Step 1: Forward `?ref=` in `ParentRegisterWizard.tsx`**
  Read `ref` from `useSearchParams()` and include `referral_code: refCode || undefined` in the `registerParent(...)` payload so under-16 redirects from `/student/register?ref=MK-T001` preserve teacher attribution.

- [ ] **Step 2: Update types & `no-store` fetch in `src/lib/api/types.ts` and `src/lib/api/teachers.ts`**
  - Add `is_assigned_teacher?: boolean` to `TeacherProfile` and `locked_subject_ids?: string[]` to directory pagination `meta`.
  - Pass `cache: "no-store"` on `getDirectoryTeachers` and `getDirectoryTeacher` so Next.js/browser never serves cached guest results after login/account switch.

- [ ] **Step 3: Display assigned-teacher badge & exclusivity-aware states on `/teachers` and `/teachers/[id]`**
  - On `/teachers` (`src/app/teachers/page.tsx`), render a subtle badge **«مدرّسك الحالي»** (or **«مدرّس مرتبط بحسابك»**) on cards where `is_assigned_teacher === true`, and re-fetch directory items whenever auth token changes.
  - On `/teachers/[id]` (`src/components/teacher/LiveTeacherPublicProfile.tsx`), handle `403` (`SUBJECT_EXCLUSIVE_RESTRICTED`) with a clear, friendly Arabic state explaining that another teacher is already assigned for this subject, with a button back to `/teachers`.

- [ ] **Step 4: Verify Frontend & Backend builds**
  - `Back`: `vendor/bin/pint --dirty --format agent` and `php artisan test --compact`.
  - `Front`: `npm run build` and `npx eslint` on modified files.

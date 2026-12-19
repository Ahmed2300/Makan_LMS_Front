# Admin Edit Platform Users Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable authorized admins (`super_admin` and `operations_manager`) to view and edit all profile/personal data for any platform user (`agent`, `teacher`, `parent`, `student`) directly from the `/admin/users` row actions menu (`⋮`), with full cross-guard A-03 uniqueness protection and audit logging.

**Architecture:** Add `GET /api/v1/admin/users/{guard}/{id}` and `PUT /api/v1/admin/users/{guard}/{id}` in `Modules/Admin`, backed by `UpdatePlatformUserRequest` and `AdminUserManagementService::getPlatformUser()` / `updatePlatformUser()`. Update `IdentityUniquenessService` to allow ignoring the user's own `(guard, id)` during updates while still enforcing A-03 uniqueness across all 5 guards. On `/admin/users`, add «تعديل البيانات» to the floating row menu and build a role-aware RTL Edit User modal that fetches full details on open and persists updates cleanly.

**Tech Stack:** Laravel 13 (Modular Monolith, Eloquent, PHPUnit 12) + Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4).

## Global Constraints

- No database schema migrations required — all fields map to existing columns and pivot tables (`teacher_subjects`, `teacher_curricula`).
- Enforce RBAC server-side: `GET` requires `admin.users.view`; `PUT` requires `admin.users.activate` (held by `super_admin` and `operations_manager`, denied to `support_agent`).
- Never allow changing `email` or `phone` to a value already belonging to another account in any guard (`409` A-03 conflict).
- Never expose `password_hash` or `two_factor_secret`.
- Log every edit to `audit_logs` (`action: admin.user.updated`) with changed field names (excluding secrets).

## Review Focus

- **Unchanged email/phone on edit:** Editing only a user's `name` or `specialty` must NOT trigger a false A-03 `409` conflict against the user's own record.
- **Conflicting email/phone on edit:** Changing a user's email or phone to another user's email/phone (even across different guards, e.g., an agent's email taken by a teacher) MUST return `409`.
- **Minor student without email/phone:** Editing a child student (`<16`) who has `email_normalized = null` and `phone_e164 = null` must allow keeping them empty.
- **Teacher pivot sync:** Updating a teacher's `subject_ids` and `curriculum_ids` must sync `teacher_subjects` and `teacher_curricula` atomically inside a DB transaction.
- **Unauthorized support agent:** A `support_agent` calling `PUT /api/v1/admin/users/{guard}/{id}` must receive `403`.

---

### Task 1: Backend — Support Self-Exclusion in A-03 Uniqueness Check

**Files:**
- Modify: `Back/Modules/Auth/app/Repositories/Contracts/GuardIdentityRepositoryInterface.php`
- Modify: `Back/Modules/Auth/app/Repositories/Eloquent/EloquentGuardIdentityRepository.php`
- Modify: `Back/Modules/Auth/app/Services/IdentityUniquenessService.php`

- [ ] **Step 1: Add optional `?GuardType $ignoreGuard = null, ?string $ignoreId = null` parameters**
  Extend `existsEmailOrPhoneAnywhere(...)` and `assertUniqueAcrossAllGuards(...)` so the query skips the row matching `($ignoreGuard, $ignoreId)` while still scanning all 5 guard tables.

---

### Task 2: Backend — Admin Show & Update Platform User Endpoints

**Files:**
- Create: `Back/Modules/Admin/app/Http/Requests/UpdatePlatformUserRequest.php`
- Modify: `Back/Modules/Admin/app/Services/AdminUserManagementService.php`
- Modify: `Back/Modules/Admin/app/Http/Controllers/AdminUserManagementController.php`
- Modify: `Back/Modules/Admin/routes/api.php`
- Create: `Back/tests/Feature/Admin/AdminEditPlatformUserTest.php`

- [ ] **Step 1: Create `UpdatePlatformUserRequest`**
  Validate shared fields (`name`, `email`, `phone` — nullable for `student`, required for `agent`/`teacher`/`parent`) plus guard-specific fields:
  - `agent`: `payout_mode`, `expected_teachers_count`
  - `teacher`: `gender`, `specialty`, `bio`, `years_of_experience`, `price_per_session`, `instapay_handle`, `stages`, `teaching_languages`, `subject_ids`, `curriculum_ids`, `is_public_visible`
  - `parent`: `preferred_channel`
  - `student`: `grade_level`, `birth_date`, `curriculum_id`

- [ ] **Step 2: Add `getPlatformUser(GuardType $guard, string $id)` and `updatePlatformUser(Admin $actor, GuardType $guard, string $id, array $data, ?string $ip)` in `AdminUserManagementService`**
  - `getPlatformUser`: loads the user (plus `subjects`/`curricula` IDs for teachers) and returns a clean JSON array without secrets.
  - `updatePlatformUser`: runs A-03 check ignoring `($guard, $id)`, updates allowed columns + syncs teacher `subject_ids`/`curriculum_ids` inside `DB::transaction`, writes `audit_logs` (`admin.user.updated`), and returns the updated payload.

- [ ] **Step 3: Wire controller methods and routes**
  In `Modules/Admin/routes/api.php`:
  - `GET /users/{guard}/{id}` → `showUser` (`whereIn('guard', ['agent', 'teacher', 'student', 'parent'])`, `admin.rbac:admin.users.view`)
  - `PUT /users/{guard}/{id}` → `updateUser` (`whereIn('guard', ['agent', 'teacher', 'student', 'parent'])`, `admin.rbac:admin.users.activate`)

- [ ] **Step 4: Write Feature Tests (`AdminEditPlatformUserTest.php`)**
  Test editing all 4 guards (`agent`, `teacher` with subjects/curricula, `parent`, `student` including minor without email/phone), unchanged email/phone allowed (`200`), duplicate email/phone across guards rejected (`409`), audit log written, and `support_agent` rejected (`403`). Run `vendor/bin/pint --dirty --format agent` and `php artisan test`.

---

### Task 3: Frontend — «تعديل البيانات» Action & Role-Aware Edit Modal on `/admin/users`

**Files:**
- Modify: `Front/src/lib/api/admin.ts`
- Modify: `Front/src/app/admin/users/page.tsx`

- [ ] **Step 1: Add API helpers in `src/lib/api/admin.ts`**
  - `AdminPlatformUserDetail` interface covering shared + role-specific fields
  - `UpdatePlatformUserPayload` interface
  - `getAdminPlatformUser(guard, id): Promise<AdminPlatformUserDetail>`
  - `updateAdminPlatformUser(guard, id, payload): Promise<AdminPlatformUserDetail>`

- [ ] **Step 2: Add «تعديل البيانات» to the row floating menu on `/admin/users`**
  Place «تعديل البيانات» as the first action inside the `⋮` dropdown above «إعادة تعيين كلمة المرور» and «تعطيل/تفعيل الحساب».

- [ ] **Step 3: Build the Edit Platform User modal in `src/app/admin/users/page.tsx`**
  - Fetch full user details via `getAdminPlatformUser(user.guard, user.id)` (plus subjects/curricula lookups when editing a teacher or student).
  - Render shared fields (الاسم، البريد الإلكتروني، رقم الهاتف) + dynamic role-specific section:
    - **وكيل:** نظام الصرف (`DIRECT_TO_TEACHERS` / `VIA_AGENT`) + العدد المتوقع للمدرسين.
    - **مدرس:** النوع، التخصص، النبذة التعريفية، سنوات الخبرة، سعر الحصة، حساب InstaPay، المراحل، لغات التدريس، المواد، المناهج، وحالة الظهور في الدليل.
    - **ولي أمر:** قناة التواصل المفضلة (`whatsapp` / `email` / `both`).
    - **طالب:** الصف الدراسي، تاريخ الميلاد، والمنهج الدراسي.
  - Keep modal open with clear inline error on `409`/`422`; on success close modal, show success banner, and refresh table via `loadUsers()`.

- [ ] **Step 4: Verify Frontend build & ESLint**
  Run `npx eslint` on modified files and `npm run build` (must exit `0`).

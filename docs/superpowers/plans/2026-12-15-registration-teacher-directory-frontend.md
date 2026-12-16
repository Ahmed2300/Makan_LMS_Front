# Makan Frontend — Registration, Teacher Profile & Directory Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build all remaining Authentication & Registration pages (Unified Login, Student Code Login, Agent Register, Parent Register + Parent Child Creation Dashboard for `< 16` students, Student `16+` Register, and Agent-Gated Teacher Register + Pending Approval), create a typed API & Auth Session layer, and wire the existing Teacher Workspace (`/teacher/dashboard`, `/teacher/profile`, `/teachers`, `/teachers/[id]`) directly to the Laravel Backend API so approved teacher profiles appear live in the Teachers Directory.

**Architecture:** Next.js 16 (App Router, Turbopack, Cache Components) with a clean client API layer (`src/lib/api/`), React Auth Context (`src/context/AuthContext.tsx`) handling access/refresh token lifecycle and guard-based route protection, and RTL Arabic UI matching the Stitch design system (`#F9F7F7`, `#112D4E`, `#3F72AF`, Cairo font, blue `MakanLogo`).

**Tech Stack:** Next.js 16.5.1, React 19, TypeScript 5, Tailwind CSS v4, Fetch API with automatic token refresh.

**Backend Contract:** Paired 1:1 with `Back/docs/superpowers/plans/2026-12-15-registration-teacher-directory-backend.md`.

## Global Constraints

- Follow Next.js 16 Cache Components rules: any dynamic route (`params`, `searchParams`) MUST wrap async access inside `<Suspense>`.
- Always use `overflow-x-clip` (never `overflow-x-hidden`) on page wrappers containing sticky/gliding sidebars.
- Reuse `<MakanLogo />` (official blue PNG), `<FooterSection />`, and `<TeacherSidebar />` across all pages.
- **Rule A (Under-16 Students):** On `/student/register`, collect `birth_date` in Step 1. If calculated age `< 16` (or Backend returns `UNDER_16_REQUIRES_PARENT`), block progression and display a clear Arabic notice directing the student to have their **Parent register them from inside `/parent/dashboard`** (with direct CTAs to `/parent/register` and `/login`).
- **Rule B (Agent-Only Teacher Registration):** On `/teacher/register`, read `?ref=AGENT_CODE` from the URL (or allow entering a valid Agent referral code) and validate it live against `GET /api/v1/referrals/validate/{code}` (requiring `type === "agent"`). When `teacher_requires_agent_referral` is `true` and no valid Agent referral code is present, show a clear "التسجيل للمدرسين متاح حالياً عبر رابط وكيل معتمد فقط" gate state and disable form submission.
- **Rule C (Visitor Price Gate):** `/teachers` and `/teachers/[id]` MUST render the locked price gate when `user === null`, and render real multi-currency `pricing` / 4-lesson packages when authenticated (replacing the temporary UI preview toggle).

## Review Focus

1. **Expired Access Token During Profile Save:** Teacher edits their profile for 20 minutes and clicks Save -> API returns `401` -> `apiClient` automatically calls `POST /api/v1/auth/refresh`, retries the `PUT /api/v1/teacher/profile` once, and preserves all form state without losing edits.
2. **Direct Visit to `/teacher/register` Without `?ref=`:** Teacher lands on `/teacher/register` directly from `/register` -> MUST NOT allow bypassing the Agent referral gate; clearly prompts for an Agent code or explains that registration requires an approved Agent's referral link.
3. **Under-16 Student Boundary on `/student/register`:** Entering a `birth_date` 15 years and 11 months ago immediately shows the Parent-required card and disables Next/Submit; entering a `birth_date` exactly 16 years ago allows registration.
4. **Pending Teacher Logging In:** A teacher with `approval_status === "pending_approval"` logs in via `/login` -> allowed into `/teacher/dashboard` (pending state) and `/teacher/profile` to complete bio/video/pricing, while NOT appearing in `/teachers` until Admin approves.
5. **Media Upload Validation:** Uploading a non-image or `> 5MB` file for avatar/cover in `/teacher/profile` shows an inline Arabic validation error before sending the request.

---

### Task 1: Environment Setup, Typed API Client & Auth Context

**Files:**
- Create: `Front/.env.local.example` (`NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`)
- Create: `Front/src/lib/api/types.ts` (shared TypeScript interfaces matching Backend JSON envelopes & models: `GuardType`, `AuthUser`, `TeacherProfile`, `DirectoryTeacher`, `SubjectLookup`, `CurriculumLookup`, `PublicSettings`, `ApiEnvelope<T>`)
- Create: `Front/src/lib/api/client.ts` (`apiFetch`, `apiUpload`, automatic `Authorization: Bearer` header injection, single-flight `POST /auth/refresh` on `401`, structured `ApiError` with `status`, `errorCode`, `errors`)
- Create: `Front/src/lib/api/auth.ts` (`login`, `loginStudentCode`, `registerAgent`, `registerParent`, `registerStudent`, `registerTeacher`, `logout`, `getMe`, `validateReferralCode`, `getPublicSettings`)
- Create: `Front/src/lib/api/teachers.ts` (`getMyTeacherProfile`, `updateMyTeacherProfile`, `uploadTeacherAvatar`, `uploadTeacherCover`, `upsertTeacherPricing`, `deleteTeacherPricing`, `getDirectoryTeachers`, `getDirectoryTeacher`, `getSubjects`, `getCurricula`)
- Create: `Front/src/lib/api/parent.ts` (`createChildStudent`, `listChildren`, `linkStudentByCode`, `resetChildPassword`)
- Create: `Front/src/context/AuthContext.tsx` (`AuthProvider`, `useAuth()` hook, token persistence, automatic `/auth/me` hydration, `requireGuard` helper)
- Modify: `Front/src/app/layout.tsx` (wrap `{children}` with `<AuthProvider>`)

**Interfaces:**
- Produces: `useAuth(): { user, guard, isLoading, isAuthenticated, login, loginWithStudentCode, setSession, logout, refreshUser }` and typed API modules in `src/lib/api/*`.

- [ ] **Step 1: Create `.env.local.example` and `src/lib/api/types.ts`**

Define exact request/response interfaces matching Backend `BaseApiController` envelope `{ success: boolean; message: string; data: T; error_code?: string; errors?: Record<string, string[]> }`.

- [ ] **Step 2: Implement `src/lib/api/client.ts`**

Implement `apiFetch<T>(path, options)` and `apiUpload<T>(path, formData)` with:
- Base URL from `process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"`.
- Automatic `Bearer` token attachment from token store.
- Single-flight refresh retry on `401` via `POST /auth/refresh`; clears session on refresh failure.

- [ ] **Step 3: Implement domain API modules (`auth.ts`, `teachers.ts`, `parent.ts`)**

Map 1:1 to Backend routes documented in the Backend Plan.

- [ ] **Step 4: Implement `AuthContext.tsx` and wire into `src/app/layout.tsx`**

Hydrate current user via `GET /auth/me` on mount when a token exists.

- [ ] **Step 5: Verify build**

Run: `cmd /c 'cd /d "d:\Freelancing projects\Makan-Platform\Front" && npm run build'`
Expected: Exit code `0`, zero TypeScript errors.

- [ ] **Step 6: Commit**

```bash
git add Front/.env.local.example Front/src/lib/api Front/src/context Front/src/app/layout.tsx
git commit -m "feat(front): add typed API client, auth context, and endpoint modules"
```

---

### Task 2: Unified Login & Student Code Login (`/login`)

**Files:**
- Create: `Front/src/app/login/page.tsx` (matches Stitch `Makan — Unified Login — Email & Phone (1440px)` + tab for Student Code login `STD-XXXX`)
- Modify: `Front/src/app/register/page.tsx` (update Teacher card subtitle/badge if `teacher_requires_agent_referral` is active)

**Interfaces:**
- Consumes: `useAuth().login`, `useAuth().loginWithStudentCode`.
- Produces: Route `/login` redirecting authenticated users by guard:
  - `teacher` -> `/teacher/dashboard`
  - `parent` -> `/parent/dashboard`
  - `student` -> `/student/dashboard` (or `/teachers` until student dashboard exists)
  - `agent` -> `/agent/dashboard`

- [ ] **Step 1: Build `/login` page with two tabs**

- Tab 1 (`البريد أو الهاتف`): Email/phone + password -> `POST /api/v1/auth/login` (with guard selector or auto-resolve per Backend `MultiGuardAuthController::login`).
- Tab 2 (`كود الطالب`): Student code (`STD-XXXX` / `MK-T001-S0001`) + password -> `POST /api/v1/auth/login/student-code`.
- Display clear Arabic error states for invalid credentials, rejected/suspended accounts (`403`), and loading spinners.

- [ ] **Step 2: Verify build**

Run: `cmd /c 'cd /d "d:\Freelancing projects\Makan-Platform\Front" && npm run build'`
Expected: Exit code `0`, `/login` route listed.

- [ ] **Step 3: Commit**

```bash
git add Front/src/app/login
git commit -m "feat(front): implement unified login and student code login page"
```

---

### Task 3: Agent-Gated Teacher Registration (`/teacher/register`) & Pending Page (`/teacher/pending`)

**Files:**
- Create: `Front/src/app/teacher/register/page.tsx` (3-step wizard matching Stitch `Makan — Teacher Register Steps 1-3` wrapped in `<Suspense>` for `useSearchParams`)
- Create: `Front/src/app/teacher/pending/page.tsx` (matches Stitch `Makan — Teacher Pending Approval (1440px)`)

**Interfaces:**
- Consumes: `validateReferralCode(code)`, `getPublicSettings()`, `getSubjects()`, `registerTeacher(payload)`, `useAuth().setSession`.
- Produces: Routes `/teacher/register` and `/teacher/pending`.

- [ ] **Step 1: Implement Mandatory Agent Referral Gate at top of `/teacher/register`**

- Read `?ref=` from `useSearchParams()`.
- Fetch `GET /api/v1/public/settings` to confirm `teacher_requires_agent_referral`.
- If `ref` is present, call `GET /api/v1/referrals/validate/{ref}` automatically and show verified Agent badge (`تسجيل عبر الوكيل المعتمد: {agent.name}`).
- If `ref` is missing or invalid while gate is enabled: render a clean Gate Card with an input to enter an Agent referral code + "تحقق من الكود" button, and an Arabic explanation that direct teacher self-registration is currently closed and requires an approved Agent's link. Block Step 1–3 progression until validated.

- [ ] **Step 2: Build the 3-step Teacher Registration Wizard**

- **Step 1 (البيانات الأساسية):** Name, Email, Phone, Password, Confirm Password.
- **Step 2 (التخصص والمواد):** Specialty, multi-select Subjects (loaded from `GET /api/v1/lookups/subjects`), Bio, optional Intro Video URL (`youtube` / `vimeo`).
- **Step 3 (بيانات الدفع والموافقة):** Optional InstaPay handle, Terms & Privacy acceptance checkbox (`terms_accepted: true`).
- Submit -> `POST /api/v1/auth/register/teacher` -> store returned tokens via `setSession` -> redirect to `/teacher/pending` (with direct CTA to `/teacher/profile` to finish setting up profile & pricing).

- [ ] **Step 3: Build `/teacher/pending` page**

Shows generated `teacher_code`, review SLA (`24 ساعة`), primary CTA `إكمال الملف والأسعار` (`/teacher/profile`), and secondary CTA `الذهاب للوحة المدرس` (`/teacher/dashboard`).

- [ ] **Step 4: Verify build**

Run: `cmd /c 'cd /d "d:\Freelancing projects\Makan-Platform\Front" && npm run build'`
Expected: Exit code `0`, `/teacher/register` and `/teacher/pending` listed.

- [ ] **Step 5: Commit**

```bash
git add Front/src/app/teacher/register Front/src/app/teacher/pending
git commit -m "feat(front): implement agent-gated teacher registration wizard and pending page"
```

---

### Task 4: Parent Registration (`/parent/register`), Parent Dashboard Child Creation (`/parent/dashboard`) & 16+ Student Registration (`/student/register`)

**Files:**
- Create: `Front/src/app/parent/register/page.tsx` (matching Stitch `Parent Register Steps 1-3`)
- Create: `Front/src/app/parent/dashboard/page.tsx` (includes linked children list + **"إضافة ابن جديد (أقل من 16 سنة)"** modal/form wired to `POST /api/v1/parent/students` + link existing student by code `POST /api/v1/parent/link-student`)
- Create: `Front/src/app/student/register/page.tsx` (matching Stitch `Student Register Steps 1-2` + `Student Generated Code` screen, with strict `< 16` age gate in Step 1)
- Create: `Front/src/app/agent/register/page.tsx` (matching Stitch `Agent Register Steps 1-3` + pending state)

**Interfaces:**
- Consumes: `registerParent`, `registerStudent`, `registerAgent`, `createChildStudent`, `listChildren`, `linkStudentByCode`, `getCurricula`.
- Produces: Complete registration coverage for all 4 roles (`student 16+`, `parent + child < 16`, `teacher via agent`, `agent`).

- [ ] **Step 1: Build `/parent/register` and `/parent/dashboard` (with Under-16 Child Creation)**

- `/parent/register`: Name, Email, Phone, Password, Terms -> `POST /api/v1/auth/register/parent` -> `setSession` -> redirect to `/parent/dashboard`.
- `/parent/dashboard`:
  - Fetches `GET /api/v1/parent/students` and displays each child's `name`, `student_code`, `grade_level`, `birth_date`, with a copy button for `student_code`.
  - "إضافة ابن جديد" form: Name, `birth_date`, Grade Level, Curriculum (`GET /api/v1/lookups/curricula`), initial Password, optional Teacher Referral Code -> `POST /api/v1/parent/students` -> shows generated `student_code` card immediately so the child can log in via `/login` (`كود الطالب`).
  - "ربط طالب بكود موجود" form -> `POST /api/v1/parent/link-student`.

- [ ] **Step 2: Build `/student/register` with strict `16+` Age Gate**

- Step 1 collects `birth_date` first (alongside Name & Grade Level).
- Client-side age check (`age < 16`): immediately displays an Arabic callout card:
  > "للطلاب أقل من 16 سنة: يتم إنشاء حسابك بأمان من خلال لوحة تحكم ولي الأمر."
  with CTA buttons: `تسجيل حساب ولي أمر` (`/parent/register`) and `دخول ولي الأمر` (`/login`), disabling form submission.
- If `age >= 16`: completes Step 2 (Curriculum, optional Email/Phone, Password, optional `?ref=TEACHER_CODE`, Terms) -> `POST /api/v1/auth/register/student` -> displays **Generated Student Code** card (`STD-XXXX`) with copy button and CTA to `/teachers`.

- [ ] **Step 3: Build `/agent/register` (Steps 1–3)**

- Name, Email, Phone, Password, Business/Academy info, Terms -> `POST /api/v1/auth/register/agent` -> shows Pending Approval confirmation with instructions that once approved, their referral link `/teacher/register?ref={AGENT_CODE}` becomes active.

- [ ] **Step 4: Verify build**

Run: `cmd /c 'cd /d "d:\Freelancing projects\Makan-Platform\Front" && npm run build'`
Expected: Exit code `0`, all 4 registration routes + `/parent/dashboard` listed.

- [ ] **Step 5: Commit**

```bash
git add Front/src/app/parent Front/src/app/student Front/src/app/agent
git commit -m "feat(front): implement parent, agent, and 16+-gated student registration plus parent child creation"
```

---

### Task 5: Wire Teacher Profile Editor, Teacher Dashboard & Teachers Directory to Live Backend APIs

**Files:**
- Modify: `Front/src/app/teacher/profile/page.tsx`
- Modify: `Front/src/app/teacher/dashboard/page.tsx`
- Modify: `Front/src/app/teachers/page.tsx`
- Modify: `Front/src/app/teachers/[id]/page.tsx`
- Modify: `Front/src/components/teacher/TeacherPublicProfileClient.tsx`
- Modify: `Front/src/components/teacher/TeacherSidebar.tsx` (wire `تسجيل الخروج` to `useAuth().logout()`)

**Interfaces:**
- Consumes: `src/lib/api/teachers.ts` & `useAuth()`.
- Produces: Full end-to-end flow: Teacher logs in -> edits profile/media/pricing -> submits for review -> Admin approves -> Teacher appears live in `/teachers` and `/teachers/[id]`.

- [ ] **Step 1: Wire `/teacher/profile` to Backend**

- Guard route: redirect to `/login` if not authenticated as `teacher`.
- On mount: load `GET /api/v1/teacher/profile`, `GET /api/v1/lookups/subjects`, and `GET /api/v1/lookups/curricula` to populate form fields, subjects, curricula, pricing rows, avatar/cover URLs, and real `approval_status`.
- Avatar & Cover pickers: validate image type + `<= 5MB`, upload via `POST /api/v1/teacher/profile/avatar` and `POST /api/v1/teacher/profile/cover`.
- Pricing add/update/delete: call `POST /api/v1/teacher/pricing` and `DELETE /api/v1/teacher/pricing/{id}`.
- `حفظ كمسودة` -> `PUT /api/v1/teacher/profile` with `submit_for_review: false`.
- `إرسال للمراجعة` -> `PUT /api/v1/teacher/profile` with `submit_for_review: true`.

- [ ] **Step 2: Wire `/teacher/dashboard` to Backend**

- Replace mock `accountState` toggle with real `approval_status` from `GET /api/v1/me/dashboard` and `GET /api/v1/me/referral-info`.
- Display real `teacher_code`, referral link (`/student/register?ref={teacher_code}`), students list, and pending vs. active view automatically based on `approval_status`.

- [ ] **Step 3: Wire `/teachers` (Preply Directory) & `/teachers/[id]` to Backend**

- `/teachers`: load subjects (`GET /api/v1/lookups/subjects`), curricula (`GET /api/v1/lookups/curricula`), and live teachers (`GET /api/v1/directory/teachers?...`) with server-side filtering & pagination (`إظهار المزيد`). Keep the Preply scroll-synced gliding video preview card.
- `/teachers/[id]`: fetch `GET /api/v1/directory/teachers/{id}` (forwarding auth header when logged in). Remove temporary Visitor/Logged-In preview toggle — drive price visibility strictly from `teacher.price_hidden_for_visitor` / `useAuth().isAuthenticated`.
- Update header auth capsule on `/teachers` and `/teachers/[id]` to show dashboard link + logout when authenticated.

- [ ] **Step 4: End-to-End Verification**

- Run `cmd /c 'cd /d "d:\Freelancing projects\Makan-Platform\Front" && npm run build'` -> PASS.
- Manual E2E flow with both servers running (`Back` on `:8000`, `Front` on `:3000`):
  1. Agent registers -> Admin approves Agent -> Agent gets referral link `/teacher/register?ref=AG-...`.
  2. Teacher tries `/teacher/register` without ref -> blocked by Agent gate.
  3. Teacher registers via Agent link -> logs in -> edits profile, uploads avatar, sets EGP/SAR pricing -> clicks `إرسال للمراجعة`.
  4. Admin approves Teacher (`is_public_visible = true`).
  5. Visitor opens `/teachers` -> sees Teacher with video preview, prices hidden.
  6. Parent registers -> creates `< 16` child from `/parent/dashboard` -> child logs in with `student_code` -> opens `/teachers/[code]` -> sees approved pricing & 4-lesson packages.

- [ ] **Step 5: Commit**

```bash
git add Front/src
git commit -m "feat(front): integrate teacher profile, dashboard, and directory with backend APIs"
```

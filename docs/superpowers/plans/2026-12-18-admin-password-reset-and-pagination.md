# Admin Password Reset Hierarchy & Cursor Pagination (Frontend) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align `/admin/admins` with the updated Backend `AdminResource` contract (`{ items, meta }` cursor pagination + `is_self`, `can_manage`, `can_reset_password`) and add a role-hierarchy-aware modal to reset another admin's password.

**Architecture:** Update the typed API helpers in `src/lib/api/admin.ts` to match the live Laravel `AdminUserManagementController` endpoints (`GET /admin/admins` cursor-paginated response and `POST /admin/admins/{id}/reset-password`). Then update `src/app/admin/admins/page.tsx` to render `items`, support loading additional pages via `next_cursor`, gate row actions using server-computed hierarchy flags, and provide a dedicated RTL reset-password modal with inline validation and error handling.

**Tech Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS v4.

**Spec:** Backend commit `34a84bd` (`Modules/Admin/app/Http/Resources/AdminResource.php`, `Modules/Admin/app/Http/Requests/ResetAdminPasswordRequest.php`, `Modules/Admin/app/Services/AdminUserManagementService.php`, `Modules/Admin/routes/api.php`).

## Global Constraints

- Keep existing Makan RTL Arabic design tokens (`#112D4E`, `#3F72AF`, `#F4F6FA`, `#E2E7F0`, `#F8FAFC`).
- Never compute role hierarchy permissions client-side for enforcement — rely strictly on server-provided `is_self`, `can_manage`, and `can_reset_password`.
- No new npm dependencies.
- Keep diffs minimal and scoped to `src/lib/api/admin.ts` and `src/app/admin/admins/page.tsx`.
- Verify with `npm run build` (must exit `0` with no TypeScript errors).

## Review Focus

- **Legacy/empty API shape guard:** What if `listAdmins` receives `{ items: [...] }` with `next_cursor: null`? The UI must render cleanly with no "عرض المزيد" button and no crash.
- **Self-row actions (`is_self: true`):** Current admin must never see "تعليق الحساب", "تغيير الدور", or "تغيير كلمة المرور" on their own row — only a navigation link to `/admin/profile`.
- **Equal/higher-rank row actions (`can_manage: false`, `can_reset_password: false`):** Row menu must not offer destructive/password actions for peers or superiors; display a clear muted notice instead.
- **Password validation & confirmation mismatch:** Passwords shorter than 8 characters, longer than 120 characters, or mismatched with confirmation must show a clear inline Arabic error without sending a request.
- **Server `403` / `422` errors during reset:** If the backend rejects (e.g., stale hierarchy flag after role demotion or weak validation), keep the modal open and display the server message inside the modal rather than silently closing it.

---

### Task 1: Update Admin API Types and Helpers

**Files:**
- Modify: `src/lib/api/admin.ts:380-436`

**Interfaces:**
- Consumes: `apiFetch` from `./client`
- Produces:
  - `AdminAccountRecord` with optional `is_self?: boolean`, `can_manage?: boolean`, `can_reset_password?: boolean`
  - `AdminListResponse`: `{ items: AdminAccountRecord[]; meta: { per_page: number; next_cursor: string | null; prev_cursor: string | null } }`
  - `listAdmins(cursor?: string | null): Promise<AdminListResponse>`
  - `resetAdminAccountPassword(adminId: string, newPassword: string, newPasswordConfirmation: string): Promise<null>`

- [ ] **Step 1: Extend `AdminAccountRecord` and add `AdminListResponse` in `src/lib/api/admin.ts`**
  Add `is_self?: boolean`, `can_manage?: boolean`, `can_reset_password?: boolean` to `AdminAccountRecord`. Define `AdminListResponse` matching `AdminUserManagementService::listAdmins()`.

- [ ] **Step 2: Update `listAdmins(cursor?: string | null)` in `src/lib/api/admin.ts`**
  Send `GET /admin/admins` (appending `?cursor=${encodeURIComponent(cursor)}` when `cursor` is provided) and return `Promise<AdminListResponse>`.

- [ ] **Step 3: Add `resetAdminAccountPassword(adminId, newPassword, newPasswordConfirmation)` in `src/lib/api/admin.ts`**
  Send `POST /admin/admins/${encodeURIComponent(adminId)}/reset-password` with JSON body `{ new_password: newPassword, new_password_confirmation: newPasswordConfirmation }`.

- [ ] **Step 4: Confirm no other caller breaks from `listAdmins` return-type change**
  Run: `git grep -n "listAdmins" -- src/`
  Expected: Only `src/lib/api/admin.ts` and `src/app/admin/admins/page.tsx` appear.

---

### Task 2: Update `/admin/admins` for Cursor Pagination & Hierarchy-Gated Actions

**Files:**
- Modify: `src/app/admin/admins/page.tsx`

**Interfaces:**
- Consumes: `listAdmins`, `resetAdminAccountPassword`, `AdminAccountRecord` from `@/lib/api/admin`
- Produces: Working `/admin/admins` page with cursor load-more, hierarchy-gated row menu, and reset-password modal.

- [ ] **Step 1: Update `loadAdmins` and add cursor pagination state**
  Track `nextCursor` (`string | null`) and `isLoadingMore` (`boolean`). Initial load replaces `admins` with `res.items` and sets `nextCursor = res.meta?.next_cursor ?? null`. Add `handleLoadMore()` that calls `listAdmins(nextCursor)` and appends unique items by `id`. Render a subtle "عرض المزيد" button below the table when `nextCursor` is non-null.

- [ ] **Step 2: Gate the floating row menu (`⋮`) using `is_self`, `can_manage`, `can_reset_password`**
  - When `admin.is_self`: show a `Link` to `/admin/profile` labeled «تعديل من ملفي الشخصي».
  - When `admin.can_reset_password`: show button «تغيير كلمة المرور» that opens the reset modal with `resetTarget = admin`, clearing previous input/error state.
  - When `admin.can_manage`: show «تغيير الدور» and «تعليق الحساب» / «تفعيل الحساب».
  - When `!admin.is_self && !admin.can_manage && !admin.can_reset_password`: show a muted non-interactive row «لا توجد صلاحية لإدارة هذا الحساب».

- [ ] **Step 3: Add the Reset Admin Password modal**
  Include state: `resetTarget`, `resetPassword`, `resetPasswordConfirm`, `resetShowPassword`, `resetError`, `isResettingPassword`.
  - Display target admin name and Arabic role label.
  - Show a calm warning banner: «سيتم إنهاء جميع الجلسات النشطة لهذا المدير فوراً بعد تغيير كلمة المرور.»
  - Inputs: «كلمة المرور الجديدة» (min 8, max 120, show/hide toggle) and «تأكيد كلمة المرور الجديدة».
  - Client-side checks before calling API: length 8–120 and exact match.
  - On API success: close modal, reset fields, and show top success banner «تم تغيير كلمة مرور (...) وإنهاء جلساته النشطة بنجاح.»
  - On API error (`403` / `422` / network): keep modal open and display `err.message` in `resetError`.
  - Support closing via backdrop click, `×`, «إلغاء», and `Escape` key (disabled while submitting).

- [ ] **Step 4: Add a subtle «أنت» badge next to the current admin's name**
  When `admin.is_self` is true, render a compact rounded badge next to `admin.name` so the admin immediately identifies their own row.

---

### Task 3: Verify Build & Commit

**Files:**
- Check: `src/lib/api/admin.ts`, `src/app/admin/admins/page.tsx`

- [ ] **Step 1: Run Next.js production build & TypeScript check**
  Run: `npm run build` inside `d:\Freelancing projects\Makan-Platform\Front`
  Expected: Exit code `0`, all 70 routes built cleanly, zero TypeScript errors.

- [ ] **Step 2: Run quick ESLint check on modified files (if configured)**
  Run: `npx eslint src/lib/api/admin.ts src/app/admin/admins/page.tsx`
  Expected: No errors.

- [ ] **Step 3: Commit cleanly on `fix/qa-batch-3`**
  Stage only `src/lib/api/admin.ts`, `src/app/admin/admins/page.tsx`, and the plan file; commit with:
  `feat(admin): support cursor pagination and hierarchy-aware password reset on /admin/admins`
  (Do not push or deploy without explicit instruction.)

import { apiFetch } from "./client";
import type { CreateChildPayload, ParentChild } from "./types";

export function listChildren(): Promise<ParentChild[]> {
  return apiFetch<ParentChild[]>("/parent/students");
}

export function createChildStudent(
  payload: CreateChildPayload,
): Promise<{ student: ParentChild }> {
  return apiFetch<{ student: ParentChild }>("/parent/students", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function linkStudentByCode(studentCode: string): Promise<unknown> {
  return apiFetch<unknown>("/parent/link-student", {
    method: "POST",
    body: JSON.stringify({ student_code: studentCode }),
  });
}

export function resetChildPassword(
  studentId: string,
  newPassword: string,
): Promise<{ student_id: string; must_change_password: boolean }> {
  return apiFetch<{ student_id: string; must_change_password: boolean }>(
    `/parent/students/${studentId}/reset-password`,
    {
      method: "POST",
      body: JSON.stringify({ new_password: newPassword }),
    },
  );
}

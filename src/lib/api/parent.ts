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

export interface ParentDashboardPayload {
  guard: "parent";
  id: string;
  name: string;
  display_code?: string | null;
  parent_code?: string | null;
  children_count?: number;
  linked_students?: ParentChild[];
  children?: ParentChild[];
}

export interface StudentDashboardPayload {
  guard: "student";
  id: string;
  name: string;
  display_code?: string | null;
  student_code?: string | null;
  grade_level: string | null;
  origin_teacher_id?: string | null;
  originating_teacher_id?: string | null;
  must_change_password: boolean;
  linked_parents?: Array<{
    id: string;
    name: string;
    parent_code: string | null;
  }>;
}

export function getParentDashboard(): Promise<ParentDashboardPayload> {
  return apiFetch<ParentDashboardPayload>("/parent/dashboard");
}

export function getStudentDashboard(): Promise<StudentDashboardPayload> {
  return apiFetch<StudentDashboardPayload>("/student/dashboard");
}

export interface LinkedChildDetail {
  id: string;
  student_code: string;
  name: string;
  birth_date: string | null;
  grade_level: string | null;
  curriculum: string | null;
  location: string | null;
  joined_at: string | null;
  origin_teacher: {
    id: string;
    teacher_code: string;
    name: string;
    specialty: string | null;
    avatar_url: string | null;
    gender: string | null;
    subjects: string[];
    curricula: string[];
    price_per_session: number | null;
    currency: string | null;
  } | null;
}

export function getLinkedChildDetails(studentId: string): Promise<LinkedChildDetail> {
  return apiFetch<LinkedChildDetail>(`/parent/students/${studentId}`);
}

export function unlinkChildStudent(studentId: string): Promise<{ unlinked: boolean }> {
  return apiFetch<{ unlinked: boolean }>(`/parent/students/${studentId}`, {
    method: "DELETE",
  });
}

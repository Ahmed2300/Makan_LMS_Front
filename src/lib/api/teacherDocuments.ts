import { apiFetch, apiFetchBlob, apiUpload } from "./client";

export type TeacherDocumentType =
  | "national_id_front"
  | "national_id_back"
  | "degree_certificate"
  | "additional";

export type TeacherDocumentStatus = "PENDING" | "VERIFIED" | "REJECTED";

export interface TeacherDocumentItem {
  id: string;
  document_type: TeacherDocumentType;
  title: string | null;
  original_filename: string;
  mime_type: string;
  size_bytes: number;
  status: TeacherDocumentStatus;
  rejection_reason: string | null;
  reviewed_at: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface UploadTeacherDocumentPayload {
  document_type: TeacherDocumentType;
  file: File;
  title?: string | null;
  replace_document_id?: string | null;
}

export const MAX_VERIFICATION_FILE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_VERIFICATION_MIME_TYPES = new Set<string>([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

/**
 * Validate a teacher verification document client-side before upload.
 * Returns a localized Arabic error string if invalid, or null when valid.
 */
export function validateVerificationFile(file: File): string | null {
  if (!ALLOWED_VERIFICATION_MIME_TYPES.has(file.type)) {
    return "صيغة الملف غير مدعومة. الصيغ المسموح بها: JPG، PNG، WebP، أو PDF.";
  }

  if (file.size > MAX_VERIFICATION_FILE_BYTES) {
    return "حجم الملف يتجاوز الحد الأقصى المسموح به (5 ميجابايت).";
  }

  return null;
}

export function getMyTeacherDocuments(): Promise<TeacherDocumentItem[]> {
  return apiFetch<TeacherDocumentItem[]>("/teacher/documents");
}

export function uploadTeacherDocument(
  payload: UploadTeacherDocumentPayload,
): Promise<TeacherDocumentItem> {
  const formData = new FormData();
  formData.append("document_type", payload.document_type);
  formData.append("file", payload.file);

  const trimmedTitle = payload.title?.trim();
  if (trimmedTitle) {
    formData.append("title", trimmedTitle);
  }

  if (payload.replace_document_id) {
    formData.append("replace_document_id", payload.replace_document_id);
  }

  return apiUpload<TeacherDocumentItem>("/teacher/documents", formData);
}

export function deleteTeacherDocument(id: string): Promise<null> {
  return apiFetch<null>(`/teacher/documents/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function fetchMyTeacherDocumentBlob(id: string): Promise<Blob> {
  return apiFetchBlob(`/teacher/documents/${encodeURIComponent(id)}/file`);
}

export function getAdminTeacherDocuments(
  teacherId: string,
): Promise<TeacherDocumentItem[]> {
  return apiFetch<TeacherDocumentItem[]>(
    `/admin/teachers/${encodeURIComponent(teacherId)}/documents`,
  );
}

export function fetchAdminTeacherDocumentBlob(id: string): Promise<Blob> {
  return apiFetchBlob(`/admin/teacher-documents/${encodeURIComponent(id)}/file`);
}

export function verifyAdminTeacherDocument(
  id: string,
): Promise<TeacherDocumentItem> {
  return apiFetch<TeacherDocumentItem>(
    `/admin/teacher-documents/${encodeURIComponent(id)}/verify`,
    { method: "PATCH" },
  );
}

export function rejectAdminTeacherDocument(
  id: string,
  reason: string,
): Promise<TeacherDocumentItem> {
  return apiFetch<TeacherDocumentItem>(
    `/admin/teacher-documents/${encodeURIComponent(id)}/reject`,
    {
      method: "PATCH",
      body: JSON.stringify({ reason }),
    },
  );
}

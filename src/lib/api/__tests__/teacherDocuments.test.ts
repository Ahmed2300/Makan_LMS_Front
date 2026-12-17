import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetchBlob, setTokens } from "../client";
import {
  deleteTeacherDocument,
  fetchAdminTeacherDocumentBlob,
  fetchMyTeacherDocumentBlob,
  getAdminTeacherDocuments,
  getMyTeacherDocuments,
  rejectAdminTeacherDocument,
  uploadTeacherDocument,
  validateVerificationFile,
  verifyAdminTeacherDocument,
} from "../teacherDocuments";

function makeFile(name: string, type: string, sizeBytes: number): File {
  const content = new Uint8Array(sizeBytes);
  return new File([content], name, { type });
}

describe("validateVerificationFile", () => {
  it("accepts JPEG, PNG, WebP, and PDF files up to 5 MB", () => {
    const fiveMb = 5 * 1024 * 1024;
    expect(validateVerificationFile(makeFile("id.jpg", "image/jpeg", 1024))).toBeNull();
    expect(validateVerificationFile(makeFile("id.png", "image/png", 2048))).toBeNull();
    expect(validateVerificationFile(makeFile("id.webp", "image/webp", 4096))).toBeNull();
    expect(validateVerificationFile(makeFile("degree.pdf", "application/pdf", fiveMb))).toBeNull();
  });

  it("rejects image/svg+xml and application/x-php with an Arabic error message", () => {
    const svgErr = validateVerificationFile(makeFile("vector.svg", "image/svg+xml", 512));
    const phpErr = validateVerificationFile(makeFile("shell.php", "application/x-php", 512));

    expect(svgErr).not.toBeNull();
    expect(svgErr).toMatch(/[\u0600-\u06FF]/);
    expect(phpErr).not.toBeNull();
    expect(phpErr).toMatch(/[\u0600-\u06FF]/);
  });

  it("rejects a 6 MB PDF with an Arabic error message", () => {
    const sixMb = 6 * 1024 * 1024;
    const sizeErr = validateVerificationFile(makeFile("large.pdf", "application/pdf", sixMb));

    expect(sizeErr).not.toBeNull();
    expect(sizeErr).toMatch(/[\u0600-\u06FF]/);
  });
});

describe("apiFetchBlob", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("attaches Bearer token and returns Blob on 200 OK", async () => {
    setTokens({ access_token: "token-123", refresh_token: "refresh-123" });
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("pdf-bytes", {
        status: 200,
        headers: { "Content-Type": "application/pdf" },
      }),
    );
    globalThis.fetch = fetchMock;

    const blob = await apiFetchBlob("/teacher/documents/doc-1/file");

    expect(typeof blob.arrayBuffer).toBe("function");
    expect(blob.size).toBe(9);
    expect(blob.type).toBe("application/pdf");
    expect(await blob.text()).toBe("pdf-bytes");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer token-123");
  });

  it("retries once on 401 after refreshing access token", async () => {
    setTokens({ access_token: "expired-token", refresh_token: "valid-refresh" });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: false, message: "Unauthorized" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            message: "ok",
            data: { access_token: "fresh-token", refresh_token: "fresh-refresh" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response("img-bytes", {
          status: 200,
          headers: { "Content-Type": "image/png" },
        }),
      );
    globalThis.fetch = fetchMock;

    const blob = await apiFetchBlob("/teacher/documents/doc-1/file");

    expect(blob.size).toBe(9);
    expect(await blob.text()).toBe("img-bytes");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const [, retryInit] = fetchMock.mock.calls[2] as [string, RequestInit];
    expect((retryInit.headers as Headers).get("Authorization")).toBe("Bearer fresh-token");
  });

  it("clears tokens, dispatches makan:auth-invalid, and throws ApiError when refresh fails on 401", async () => {
    setTokens({ access_token: "expired-token", refresh_token: "bad-refresh" });
    const authInvalidListener = vi.fn();
    window.addEventListener("makan:auth-invalid", authInvalidListener);

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: false, message: "انتهت الجلسة" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ success: false, message: "Invalid refresh" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }),
      );
    globalThis.fetch = fetchMock;

    await expect(apiFetchBlob("/teacher/documents/doc-1/file")).rejects.toThrow(ApiError);
    expect(authInvalidListener).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem("makan_access_token")).toBeNull();

    window.removeEventListener("makan:auth-invalid", authInvalidListener);
  });

  it("throws ApiError with server message on non-OK response", async () => {
    setTokens({ access_token: "token-123" });
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: false,
          message: "المستند غير موجود",
          error_code: "NOT_FOUND",
        }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      ),
    );

    await expect(apiFetchBlob("/teacher/documents/missing/file")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      message: "المستند غير موجود",
      errorCode: "NOT_FOUND",
    });
  });
});

describe("teacherDocuments API wrappers", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    window.localStorage.clear();
    setTokens({ access_token: "token-abc" });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("calls the expected teacher and admin document endpoints", async () => {
    const sampleDoc = {
      id: "doc-1",
      document_type: "national_id_front",
      title: null,
      original_filename: "front.jpg",
      mime_type: "image/jpeg",
      size_bytes: 1234,
      status: "PENDING",
      rejection_reason: null,
      reviewed_at: null,
      created_at: "2026-12-17T10:00:00Z",
      updated_at: "2026-12-17T10:00:00Z",
    };

    const fetchMock = vi.fn<typeof fetch>(async (input) => {
      const url = String(input);
      if (url.endsWith("/file")) {
        return new Response("ok", {
          status: 200,
          headers: { "Content-Type": "image/jpeg" },
        });
      }
      if (url.endsWith("/teacher/documents") && !url.includes("admin")) {
        return new Response(JSON.stringify({ success: true, message: "ok", data: [sampleDoc] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ success: true, message: "ok", data: sampleDoc }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });
    globalThis.fetch = fetchMock;

    await getMyTeacherDocuments();
    const file = makeFile("front.jpg", "image/jpeg", 100);
    await uploadTeacherDocument({
      document_type: "national_id_front",
      file,
      title: "البطاقة",
      replace_document_id: "old-id",
    });
    await deleteTeacherDocument("doc-1");
    await fetchMyTeacherDocumentBlob("doc-1");
    await getAdminTeacherDocuments("teacher-9");
    await fetchAdminTeacherDocumentBlob("doc-1");
    await verifyAdminTeacherDocument("doc-1");
    await rejectAdminTeacherDocument("doc-1", "صورة غير واضحة");

    const calls = fetchMock.mock.calls.map(([url, init]) => ({
      url: String(url),
      method: init?.method ?? "GET",
      body: init?.body,
    }));

    expect(calls[0].url).toMatch(/\/teacher\/documents$/);
    expect(calls[0].method).toBe("GET");

    expect(calls[1].url).toMatch(/\/teacher\/documents$/);
    expect(calls[1].method).toBe("POST");
    expect(calls[1].body).toBeInstanceOf(FormData);
    const fd = calls[1].body as FormData;
    expect(fd.get("document_type")).toBe("national_id_front");
    expect(fd.get("title")).toBe("البطاقة");
    expect(fd.get("replace_document_id")).toBe("old-id");
    expect(fd.get("file")).toBeInstanceOf(File);

    expect(calls[2].url).toMatch(/\/teacher\/documents\/doc-1$/);
    expect(calls[2].method).toBe("DELETE");

    expect(calls[3].url).toMatch(/\/teacher\/documents\/doc-1\/file$/);
    expect(calls[3].method).toBe("GET");

    expect(calls[4].url).toMatch(/\/admin\/teachers\/teacher-9\/documents$/);
    expect(calls[4].method).toBe("GET");

    expect(calls[5].url).toMatch(/\/admin\/teacher-documents\/doc-1\/file$/);
    expect(calls[5].method).toBe("GET");

    expect(calls[6].url).toMatch(/\/admin\/teacher-documents\/doc-1\/verify$/);
    expect(calls[6].method).toBe("PATCH");

    expect(calls[7].url).toMatch(/\/admin\/teacher-documents\/doc-1\/reject$/);
    expect(calls[7].method).toBe("PATCH");
    expect(calls[7].body).toBe(JSON.stringify({ reason: "صورة غير واضحة" }));
  });
});

import { apiFetch, apiUpload } from "./client";
import type { PayoutMode } from "./types";

export interface AgentReferredTeacher {
  id: string;
  name: string;
  teacher_code: string | null;
  specialty: string | null;
  approval_status: string;
  created_at: string | null;
}

export interface AgentDashboardPayload {
  guard: "agent";
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  display_code: string | null;
  approval_status: string;
  payout_mode: PayoutMode;
  referral_link: string | null;
  followers_count: number;
  active_teachers_count?: number;
  pending_teachers_count?: number;
  teachers?: AgentReferredTeacher[];
  created_at?: string | null;
  avatar_url?: string | null;
  cover_url?: string | null;
  account_settings?: Record<string, unknown>;
}

export function getAgentDashboard(): Promise<AgentDashboardPayload> {
  return apiFetch<AgentDashboardPayload>("/agent/dashboard");
}

export function updateAgentPassword(payload: {
  password: string;
  password_confirmation: string;
}): Promise<{ updated: boolean }> {
  return apiFetch<{ updated: boolean }>("/me/password", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function updateAgentAccountSettings(
  accountSettings: Record<string, unknown>,
): Promise<{ account_settings: Record<string, unknown> }> {
  return apiFetch<{ account_settings: Record<string, unknown> }>(
    "/me/account-settings",
    {
      method: "PUT",
      body: JSON.stringify({ account_settings: accountSettings }),
    },
  );
}

export function uploadAgentAvatar(file: File): Promise<{ avatar_url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  return apiUpload<{ avatar_url: string }>("/agent/profile/avatar", formData);
}

export function uploadAgentCover(file: File): Promise<{ cover_url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  return apiUpload<{ cover_url: string }>("/agent/profile/cover", formData);
}

export function formatPayoutModeAr(mode?: PayoutMode | string | null): string {
  if (mode === "VIA_AGENT") {
    return "عبر الوكيل / الأكاديمية";
  }
  return "مباشرة للمدرسين";
}

export function formatAgentPhoneDisplay(phone?: string | null): string {
  if (!phone) return "—";
  const cleaned = phone.trim();
  const egMatch = cleaned.match(/^\+20(\d{2})(\d{4})(\d{4})$/);
  if (egMatch) {
    return `+20 ${egMatch[1]} ${egMatch[2]} ${egMatch[3]}`;
  }
  return cleaned;
}

export function formatDateSlash(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function buildLocalReferralLink(
  agentCode?: string | null,
  fallback?: string | null,
): string {
  if (!agentCode) return fallback ?? "";
  if (typeof window !== "undefined") {
    return `${window.location.origin}/teacher/register?ref=${agentCode}`;
  }
  return fallback ?? `/teacher/register?ref=${agentCode}`;
}

/**
 * Generates deterministic QR-like 29x29 modules seeded from the agent's referral URL/code
 * and downloads a crisp SVG pass card matching Stitch's Deep Navy Agent Pass.
 */
export function buildAgentQrRects(
  seedText: string,
): Array<{ x: number; y: number }> {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < 29; y++) {
    for (let x = 0; x < 29; x++) {
      const inTopLeft = x < 8 && y < 8;
      const inTopRight = x >= 21 && y < 8;
      const inBottomLeft = x < 8 && y >= 21;
      if (inTopLeft || inTopRight || inBottomLeft) continue;

      // Timing pattern lines
      if (x === 6 || y === 6) {
        if ((x + y) % 2 === 0) rects.push({ x, y });
        continue;
      }

      hash ^= (x * 31 + y * 97) & 0xff;
      hash = Math.imul(hash, 16777619);
      if ((hash >>> 3) % 11 < 5) {
        rects.push({ x, y });
      }
    }
  }
  return rects;
}

export function downloadAgentQrPassSvg(params: {
  agentName: string;
  agentCode: string;
  referralUrl: string;
}): void {
  const { agentName, agentCode, referralUrl } = params;
  const rects = buildAgentQrRects(referralUrl || agentCode)
    .map((r) => `<rect x="${r.x}" y="${r.y}" width="1" height="1" />`)
    .join("");

  const safeName = agentName
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  const safeUrl = referralUrl
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="320" viewBox="0 0 600 320">
  <rect width="600" height="320" rx="28" fill="#112D4E"/>
  <circle cx="34" cy="34" r="5" fill="#E8C86A"/>
  <text x="560" y="64" text-anchor="end" fill="#B8C9DF" font-family="Cairo, Arial, sans-serif" font-size="16">بطاقة الوكيل المعتمد — منصة مكان</text>
  <text x="560" y="112" text-anchor="end" fill="#FFFFFF" font-family="Cairo, Arial, sans-serif" font-size="28" font-weight="700">${safeName}</text>
  <text x="560" y="164" text-anchor="end" fill="#E8C86A" font-family="Cairo, Arial, sans-serif" font-size="14">كود الوكيل الثابت</text>
  <text x="560" y="204" text-anchor="end" fill="#FFFFFF" font-family="Cairo, monospace" font-size="34" font-weight="700">${agentCode}</text>
  <text x="560" y="274" text-anchor="end" fill="#B8C9DF" font-family="monospace" font-size="13">${safeUrl}</text>
  <rect x="40" y="72" width="168" height="168" rx="20" fill="#FFFFFF"/>
  <g transform="translate(53, 85) scale(4.9)" fill="#112D4E" shape-rendering="crispEdges">
    <path d="M0,0 h7 v7 h-7 z M1,1 v5 h5 v-5 z M2,2 h3 v3 h-3 z" />
    <path d="M22,0 h7 v7 h-7 z M23,1 v5 h5 v-5 z M24,2 h3 v3 h-3 z" />
    <path d="M0,22 h7 v7 h-7 z M1,23 v5 h5 v-5 z M2,24 h3 v3 h-3 z" />
    ${rects}
  </g>
</svg>`;

  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `makan-agent-${agentCode}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

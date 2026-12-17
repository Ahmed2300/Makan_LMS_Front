import type { TeacherProfile } from "@/lib/api/types";

export function getTeacherDefaultVisual(teacher?: Partial<TeacherProfile> | null) {
  const isFemale = teacher?.gender === "female";
  return {
    avatarSrc:
      teacher?.avatar_url ||
      (isFemale
        ? "/images/teacher_female_vector.png"
        : "/images/agent_register_cutout.png"),
    avatarGradient: isFemale
      ? "linear-gradient(180deg, #EC7B9B 0%, #FCE6ED 100%)"
      : "linear-gradient(180deg, #A3C6E8 0%, #EAF2FB 100%)",
    coverGradient: isFemale
      ? "radial-gradient(60% 110% at 88% 20%, rgba(249, 216, 227, 0.85) 0%, rgba(252, 230, 237, 0) 70%), radial-gradient(55% 110% at 15% 25%, rgba(219, 226, 239, 0.88) 0%, rgba(219, 226, 239, 0) 70%), linear-gradient(270deg, #FCE6ED 0%, #FAF8FA 48%, #DBE2EF 100%)"
      : "radial-gradient(60% 110% at 88% 20%, rgba(163, 198, 232, 0.45) 0%, rgba(234, 242, 251, 0) 70%), radial-gradient(55% 110% at 15% 25%, rgba(250, 235, 149, 0.45) 0%, rgba(255, 253, 245, 0) 70%), linear-gradient(270deg, #EAF2FB 0%, #FAF8FA 48%, #FFFDF5 100%)",
  };
}

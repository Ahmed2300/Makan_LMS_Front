"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getDirectoryTeacher } from "@/lib/api/teachers";
import { ApiError } from "@/lib/api/client";
import type { TeacherProfile } from "@/lib/api/types";
import { getTeacherDefaultVisual } from "@/lib/teacherVisuals";
import {
  TeacherPublicProfileClient,
  type TeacherPublicData,
} from "@/components/teacher/TeacherPublicProfileClient";

function mapToPublicData(t: TeacherProfile): TeacherPublicData {
  const visual = getTeacherDefaultVisual(t);
  const subjectsText =
    t.subjects && t.subjects.length > 0
      ? t.subjects.map((s) => s.name_ar).join(" · ")
      : t.specialty || "مدرس معتمد";
  const curriculaText =
    t.curricula && t.curricula.length > 0
      ? t.curricula.map((c) => c.name_ar).join(" · ")
      : "المنهج المصري والخليجي";
  const stagesText =
    t.stages && t.stages.length > 0
      ? t.stages.join(" · ")
      : "ابتدائي · إعدادي · ثانوي";
  const langsText =
    t.teaching_languages && t.teaching_languages.length > 0
      ? `التدريس بـ ${t.teaching_languages.join(" و")}`
      : "التدريس باللغة العربية";

  const packages = (t.pricing ?? []).map((p) => {
    const perSession = Number(p.price_per_session);
    const total = perSession * 4;
    return {
      id: p.id,
      title: `باقة 4 حصص · ${p.currency}`,
      perLessonText: `${perSession} ${p.currency} / الحصة`,
      totalPriceText: `${total} ${p.currency}`,
    };
  });

  return {
    id: t.id,
    code: t.teacher_code,
    name: t.name,
    roleSubtitle: `${t.specialty || subjectsText}${
      t.years_of_experience ? ` · خبرة ${t.years_of_experience} سنوات` : ""
    }`,
    avatarSrc: visual.avatarSrc,
    avatarGradient: visual.avatarGradient,
    coverUrl: t.cover_url ?? null,
    coverGradient: visual.coverGradient,
    curriculaChip: curriculaText,
    stagesChip: stagesText,
    languageChip: langsText,
    videoDuration: t.intro_video?.url ? "فيديو تعريفي" : "—",
    videoUrl: t.intro_video?.url ?? null,
    bio: t.bio || "مدرس معتمد في منصة مكان التعليمية.",
    subjectsTile: subjectsText,
    curriculaTile: curriculaText,
    stagesTile: stagesText,
    teachingPoints: [
      {
        title: "شرح منظم بالأمثلة العملية",
        description: "تبسيط المفاهيم الدراسية بخطوات واضحة تناسب مستوى الطالب.",
        icon: "screen",
      },
      {
        title: "أوراق مراجعة وتدريبات دورية",
        description: "تلخيص مركّز وأسئلة تطبيقية بعد كل وحدة دراسية.",
        icon: "file",
      },
      {
        title: "متابعة مستمرة لمستوى الطالب",
        description: "توضيح نقاط القوة والجوانب التي تحتاج إلى تركيز.",
        icon: "shield",
      },
    ],
    packages,
  };
}

export function LiveTeacherPublicProfile({ id }: { id: string }) {
  const [teacher, setTeacher] = useState<TeacherPublicData | null>(null);
  const [priceHidden, setPriceHidden] = useState(true);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [restrictedMsg, setRestrictedMsg] = useState<string | null>(null);

  useEffect(() => {
    getDirectoryTeacher(id)
      .then((res) => {
        setPriceHidden(Boolean(res.price_hidden_for_visitor));
        setTeacher(mapToPublicData(res));
      })
      .catch((err: unknown) => {
        if (
          err instanceof ApiError &&
          err.status === 403 &&
          err.errorCode === "SUBJECT_EXCLUSIVE_RESTRICTED"
        ) {
          setRestrictedMsg(
            err.message ||
              "هذا المدرس غير متاح ضمن دليل المواد المرتبطة بحسابك الحالي.",
          );
          return;
        }
        setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#F9F7F7] p-8 text-sm text-[#52657A]"
      >
        جاري تحميل ملف المدرس...
      </div>
    );
  }

  if (restrictedMsg) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen flex-col items-center justify-center bg-[#F9F7F7] p-8 text-center text-[#112D4E]"
      >
        <h1 className="text-xl font-bold">هذا المدرس غير متاح لحسابك</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#52657A]">
          {restrictedMsg} يمكنك تصفح مدرّسين آخرين في المواد الأخرى من دليل
          المدرسين.
        </p>
        <Link
          href="/teachers"
          className="mt-5 rounded-full bg-[#112D4E] px-6 py-2.5 text-xs font-bold text-white"
        >
          العودة إلى دليل المدرسين
        </Link>
      </div>
    );
  }

  if (notFound || !teacher) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen flex-col items-center justify-center bg-[#F9F7F7] p-8 text-center text-[#112D4E]"
      >
        <h1 className="text-xl font-bold">الملف غير متاح حالياً</h1>
        <p className="mt-2 text-sm text-[#52657A]">
          قد يكون حساب المدرس قيد المراجعة أو غير مدرج في الدليل حالياً.
        </p>
        <Link
          href="/teachers"
          className="mt-5 rounded-full bg-[#112D4E] px-6 py-2.5 text-xs font-bold text-white"
        >
          العودة إلى دليل المدرسين
        </Link>
      </div>
    );
  }

  return (
    <TeacherPublicProfileClient
      teacher={teacher}
      priceHidden={priceHidden}
    />
  );
}

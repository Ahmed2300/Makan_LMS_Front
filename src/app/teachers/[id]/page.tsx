import { Suspense } from "react";
import {
  TeacherPublicProfileClient,
  type TeacherPublicData,
} from "@/components/teacher/TeacherPublicProfileClient";

const MOCK_TEACHERS: Record<string, TeacherPublicData> = {
  mona: {
    id: "mona",
    code: "MK-T001",
    name: "أ. منى سعيد",
    roleSubtitle: "معلمة لغة عربية · خبرة 8 سنوات",
    avatarSrc: "/images/teacher_female_vector.png",
    avatarGradient: "linear-gradient(180deg, #EC7B9B 0%, #FCE6ED 100%)",
    coverGradient:
      "radial-gradient(60% 110% at 88% 20%, rgba(249, 216, 227, 0.85) 0%, rgba(252, 230, 237, 0) 70%), radial-gradient(55% 110% at 15% 25%, rgba(219, 226, 239, 0.88) 0%, rgba(219, 226, 239, 0) 70%), linear-gradient(270deg, #FCE6ED 0%, #FAF8FA 48%, #DBE2EF 100%)",
    curriculaChip: "المنهج المصري والسعودي",
    stagesChip: "ابتدائي · إعدادي · ثانوي",
    languageChip: "التدريس باللغة العربية",
    videoDuration: "01:45",
    bio: "معلمة لغة عربية متخصصة في النحو والبلاغة وتطوير مهارات القراءة والكتابة للمراحل الابتدائية والإعدادية والثانوية. أعتمد على الشرح المنظم والتدريب العملي لمساعدة الطالب على الفهم الثابت والاستعداد للاختبارات.",
    subjectsTile: "اللغة العربية (النحو والبلاغة)",
    curriculaTile: "المنهج المصري والسعودي",
    stagesTile: "ابتدائي · إعدادي · ثانوي",
    teachingPoints: [
      {
        title: "شرح منظم بالأمثلة العملية",
        description:
          "تبسيط قواعد النحو والبلاغة بخطوات واضحة تناسب مستوى الطالب.",
        icon: "screen",
      },
      {
        title: "أوراق مراجعة وتدريبات دورية",
        description: "تلخيص مركّز وأسئلة تطبيقية بعد كل وحدة دراسية.",
        icon: "file",
      },
      {
        title: "متابعة مستمرة لمستوى الطالب",
        description:
          "توضيح نقاط القوة والجوانب التي تحتاج إلى تركيز قبل الاختبارات.",
        icon: "shield",
      },
    ],
    packages: [
      {
        id: "egyptian",
        title: "باقة 4 حصص · المنهج المصري",
        perLessonText: "150 ج.م / الحصة",
        totalPriceText: "600 ج.م",
      },
      {
        id: "saudi",
        title: "باقة 4 حصص · المنهج السعودي",
        perLessonText: "35 ر.س / الحصة",
        totalPriceText: "140 ر.س",
      },
    ],
  },
  tarek: {
    id: "tarek",
    code: "MK-T002",
    name: "أ. طارق حسن",
    roleSubtitle: "معلم رياضيات · خبرة 10 سنوات",
    avatarSrc: "/images/parent_register_cutout.png",
    avatarGradient: "linear-gradient(180deg, #E8C86A 0%, #FDF7E6 100%)",
    coverGradient:
      "radial-gradient(60% 110% at 88% 20%, rgba(253, 241, 199, 0.9) 0%, rgba(253, 247, 230, 0) 70%), radial-gradient(55% 110% at 15% 25%, rgba(219, 226, 239, 0.88) 0%, rgba(219, 226, 239, 0) 70%), linear-gradient(270deg, #FDF7E6 0%, #FAF8FA 48%, #DBE2EF 100%)",
    curriculaChip: "المنهج المصري",
    stagesChip: "إعدادي · ثانوي",
    languageChip: "التدريس باللغة العربية",
    videoDuration: "02:10",
    bio: "معلم رياضيات متخصص في الجبر والهندسة وحساب المثلثات للمرحلتين الإعدادية والثانوية. أركز على فهم الفكرة الأساسية وحل أكبر قدر من المسائل المتدرجة لبناء ثقة الطالب.",
    subjectsTile: "الرياضيات (جبر وهندسة)",
    curriculaTile: "المنهج المصري",
    stagesTile: "إعدادي · ثانوي",
    teachingPoints: [
      {
        title: "حل مسائل متدرج خطوة بخطوة",
        description: "تدريب الطالب على استراتيجيات الحل السريع والدقيق.",
        icon: "screen",
      },
      {
        title: "بنك أسئلة ونماذج امتحانات",
        description: "اختبارات قصيرة أسبوعية لقياس التقدم الفعلي.",
        icon: "file",
      },
      {
        title: "متابعة واجبات وتقارير واضحة",
        description: "مراجعة الأخطاء الشائعة وتثبيت القوانين الأساسية.",
        icon: "shield",
      },
    ],
    packages: [
      {
        id: "egyptian",
        title: "باقة 4 حصص · المنهج المصري",
        perLessonText: "180 ج.م / الحصة",
        totalPriceText: "720 ج.م",
      },
    ],
  },
  hoda: {
    id: "hoda",
    code: "MK-T003",
    name: "أ. هدى إبراهيم",
    roleSubtitle: "معلمة علوم · خبرة 7 سنوات",
    avatarSrc: "/images/live_classroom_vector.png",
    avatarGradient: "linear-gradient(180deg, #7DC4A8 0%, #ECF8F2 100%)",
    coverGradient:
      "radial-gradient(60% 110% at 88% 20%, rgba(191, 227, 211, 0.85) 0%, rgba(236, 248, 242, 0) 70%), radial-gradient(55% 110% at 15% 25%, rgba(219, 226, 239, 0.88) 0%, rgba(219, 226, 239, 0) 70%), linear-gradient(270deg, #ECF8F2 0%, #FAF8FA 48%, #DBE2EF 100%)",
    curriculaChip: "المنهج المصري والسعودي",
    stagesChip: "ابتدائي · إعدادي",
    languageChip: "التدريس باللغة العربية",
    videoDuration: "01:35",
    bio: "معلمة علوم متخصصة في تبسيط المفاهيم العلمية والتجارب المدرسية للمرحلتين الابتدائية والإعدادية بأسلوب تفاعلي محبب للطلاب.",
    subjectsTile: "العلوم",
    curriculaTile: "المنهج المصري والسعودي",
    stagesTile: "ابتدائي · إعدادي",
    teachingPoints: [
      {
        title: "ربط الدروس بتجارب بصرية مبسطة",
        description: "توضيح الظواهر العلمية بأمثلة من الحياة اليومية.",
        icon: "screen",
      },
      {
        title: "ملخصات ومقارنات منظمة",
        description: "جداول ومخططات ذهنية لتسهيل المراجعة قبل الاختبار.",
        icon: "file",
      },
      {
        title: "تقييم مستمر بعد كل درس",
        description: "متابعة استيعاب الطالب أولاً بأول.",
        icon: "shield",
      },
    ],
    packages: [
      {
        id: "egyptian",
        title: "باقة 4 حصص · المنهج المصري",
        perLessonText: "140 ج.م / الحصة",
        totalPriceText: "560 ج.م",
      },
      {
        id: "saudi",
        title: "باقة 4 حصص · المنهج السعودي",
        perLessonText: "30 ر.س / الحصة",
        totalPriceText: "120 ر.س",
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(MOCK_TEACHERS).map((id) => ({ id }));
}

async function TeacherProfileLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const teacher = MOCK_TEACHERS[id] ?? MOCK_TEACHERS.mona;

  return <TeacherPublicProfileClient teacher={teacher} />;
}

export default function TeacherPublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F9F7F7] text-sm font-semibold text-[#52657A]">
          جاري تحميل ملف المعلم...
        </div>
      }
    >
      <TeacherProfileLoader params={params} />
    </Suspense>
  );
}

export type TeacherToolStatus = "ready" | "preview" | "soon";

export interface TeacherToolMeta {
  slug: string;
  title: string;
  description: string;
  status: TeacherToolStatus;
}

export const TEACHER_TOOLS_REGISTRY: Record<string, TeacherToolMeta> = {
  whiteboard: {
    slug: "whiteboard",
    title: "السبورة الذكية للشرح المباشر",
    description:
      "سبورة تفاعلية بوضع مشاركة الشاشة للرسم والكتابة ولصق صور الكتاب.",
    status: "ready",
  },
  "marketing-studio": {
    slug: "marketing-studio",
    title: "استوديو التسويق وكارت QR",
    description: "صمّم كارت دعوة ببياناتك الحقيقية ورابط إحالتك ورمز QR.",
    status: "ready",
  },
  "parent-report": {
    slug: "parent-report",
    title: "تقرير ولي الأمر للواتساب",
    description: "أنشئ رسالة متابعة واضحة ومرتبة لإرسالها لولي الأمر بضغطة.",
    status: "ready",
  },
  "income-calculator": {
    slug: "income-calculator",
    title: "حاسبة الدخل والهدف الشهري",
    description: "احسب عدد الطلاب والحصص اللازمة لتحقيق هدفك الشهري.",
    status: "ready",
  },
  "lesson-plan": {
    slug: "lesson-plan",
    title: "مولّد خطة الحصة السريع",
    description: "قوالب جاهزة لتقسيم وقت الحصة — النسخة التفاعلية قريباً.",
    status: "preview",
  },
  "level-adapter": {
    slug: "level-adapter",
    title: "مكيّف المستويات (3 نسخ)",
    description: "نماذج مكيّفة لثلاثة مستويات — النسخة التفاعلية قريباً.",
    status: "preview",
  },
  "quiz-generator": {
    slug: "quiz-generator",
    title: "مولّد الكويزات والبطاقات",
    description: "قوالب بطاقات مراجعة وكويزات — النسخة التفاعلية قريباً.",
    status: "preview",
  },
  "exam-builder": {
    slug: "exam-builder",
    title: "مولّد الامتحانات وأوراق العمل",
    description: "قالب ورقة امتحان ببياناتك الحقيقية — التوليد الذكي قريباً.",
    status: "preview",
  },
  "ai-assistant": {
    slug: "ai-assistant",
    title: "مساعد المدرس الشخصي",
    description: "مساعد ذكي مخصص للمناهج العربية لإعداد الأمثلة وطرق الشرح.",
    status: "soon",
  },
  "grading-assistant": {
    slug: "grading-assistant",
    title: "مساعد التصحيح والملاحظات",
    description: "تقييم تلقائي للإجابات المقالية واقتراح ملاحظات تشجيعية.",
    status: "soon",
  },
  "student-tracker": {
    slug: "student-tracker",
    title: "لوحة متابعة الطلاب (الألوان)",
    description: "متابعة حضور وتقدم طلابك المرتبطين بك على منصة مكان.",
    status: "soon",
  },
  library: {
    slug: "library",
    title: "مكتبتي والمفضلة",
    description: "أرشيف سحابي لحفظ الامتحانات والخطط والسبورات ومشاركتها.",
    status: "soon",
  },
  schedule: {
    slug: "schedule",
    title: "منظّم المواعيد والتذكير",
    description: "جدول حصصك المرتبط بالمنصة مع تذكيرات تلقائية للطلاب.",
    status: "soon",
  },
};

export const TOOL_STATUS_LABEL: Record<
  TeacherToolStatus,
  { text: string; pillClass: string }
> = {
  ready: {
    text: "جاهز",
    pillClass: "bg-[#EAF7F0] text-[#15803D] border-[#15803D]/20",
  },
  preview: {
    text: "قوالب جاهزة",
    pillClass: "bg-[#FFFBEB] text-[#B45309] border-[#D97706]/25",
  },
  soon: {
    text: "قريباً",
    pillClass: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
  },
};

export function getToolStatusByHref(href: string): TeacherToolStatus {
  const slug = href.split("/").filter(Boolean).pop() ?? "";
  return TEACHER_TOOLS_REGISTRY[slug]?.status ?? "ready";
}

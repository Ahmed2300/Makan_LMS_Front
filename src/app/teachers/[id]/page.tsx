import { Suspense } from "react";
import { LiveTeacherPublicProfile } from "@/components/teacher/LiveTeacherPublicProfile";

async function TeacherProfileLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LiveTeacherPublicProfile id={id} />;
}

export default function TeacherPublicProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div dir="rtl" className="min-h-screen bg-[#F9F7F7] p-12 text-center text-sm text-[#64748B]">
          جاري تحميل ملف المدرس...
        </div>
      }
    >
      <TeacherProfileLoader params={params} />
    </Suspense>
  );
}

export function TeacherToolsSkeleton() {
  return (
    <div className="min-w-0 animate-pulse" aria-busy="true" aria-label="جاري تحميل أدوات المدرس">
      <div className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 p-6 lg:p-9">
        {/* Top Header Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="h-[34px] w-40 rounded-xl bg-[#E8EDF4]" />
          <div className="flex items-center gap-3">
            <div className="h-[42px] w-36 rounded-full bg-[#E8EDF4]" />
            <div className="h-11 w-11 rounded-full bg-[#E8EDF4]" />
          </div>
        </div>

        {/* Hero Whiteboard Banner Skeleton */}
        <div className="h-[112px] w-full rounded-[24px] bg-[#DCE4F0]" />

        {/* Pinned Favorites Strip Skeleton */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="h-5 w-28 rounded-lg bg-[#E8EDF4]" />
          <div className="h-10 w-36 rounded-full bg-[#E8EDF4]" />
          <div className="h-10 w-44 rounded-full bg-[#E8EDF4]" />
          <div className="h-10 w-40 rounded-full bg-[#E8EDF4]" />
        </div>

        {/* Sticky Filter & Search Skeleton */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-2">
          <div className="flex items-center gap-2.5">
            <div className="h-[38px] w-24 rounded-full bg-[#E8EDF4]" />
            <div className="h-[38px] w-36 rounded-full bg-[#E8EDF4]" />
            <div className="h-[38px] w-32 rounded-full bg-[#E8EDF4]" />
          </div>
          <div className="h-[42px] w-full rounded-[14px] bg-[#E8EDF4] sm:w-[280px]" />
        </div>

        {/* 12 Colored Bento Card Skeletons */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="flex min-h-[192px] flex-col justify-between rounded-[20px] border border-[#E8EDF4] bg-white p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-1 flex-col gap-2">
                  <div className="h-5 w-3/4 rounded-lg bg-[#E8EDF4]" />
                  <div className="h-4 w-full rounded-lg bg-[#F4F6FA]" />
                </div>
                <div className="h-9 w-9 rounded-full bg-[#F4F6FA]" />
              </div>
              <div className="mt-5 flex items-end justify-between gap-3">
                <div className="h-14 w-14 rounded-2xl bg-[#EEF2F7]" />
                <div className="h-9 w-24 rounded-full bg-[#E8EDF4]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

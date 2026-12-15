export function MakanLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const iconSize = size === "lg" ? "h-9 w-9" : "h-8 w-8";
  const textSize = size === "lg" ? "text-2xl" : "text-xl";

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`flex ${iconSize} items-center justify-center rounded-xl bg-[#112D4E] text-white shadow-sm`}
      >
        <svg
          className="h-4.5 w-4.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      </span>
      <span className={`${textSize} font-extrabold tracking-normal text-[#112D4E]`}>
        مكان
      </span>
    </span>
  );
}

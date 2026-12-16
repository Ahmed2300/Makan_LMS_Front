export function MakanLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const heightClass =
    size === "lg" ? "h-10" : size === "sm" ? "h-7" : "h-8";

  return (
    <img
      src="/images/makan-logo.png"
      alt="منصة مكان"
      className={`${heightClass} w-auto object-contain select-none`}
    />
  );
}

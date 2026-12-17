export function MakanLogo({
  size = "md",
  variant = "default",
}: {
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "default" | "white";
}) {
  const heightClass =
    size === "xl"
      ? "h-11"
      : size === "lg"
        ? "h-10"
        : size === "sm"
          ? "h-7"
          : "h-8";

  const src =
    variant === "white"
      ? "/images/makan-logo-white.png"
      : "/images/makan-logo.png";

  return (
    <img
      src={src}
      alt="منصة مكان"
      className={`${heightClass} w-auto object-contain select-none`}
    />
  );
}

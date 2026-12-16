import type { Metadata } from "next";
import { MarketingStudioClient } from "@/components/teacher/tools/MarketingStudioClient";

export const metadata: Metadata = {
  title: "استوديو التسويق وكارت QR | مكان",
  description:
    "صمّم كارتك التعريفي وقوالب السوشيال وواتساب مع باركود صفحتك في مكان.",
};

export default function MarketingStudioPage() {
  return <MarketingStudioClient />;
}

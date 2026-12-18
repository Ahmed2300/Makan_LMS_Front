import type { Metadata } from "next";
import { ToolComingSoonView } from "@/components/teacher/tools/ToolStatusGate";

export const metadata: Metadata = {
  title: "مكتبتي والمفضلة | مكان",
};

export default function SavedLibraryPage() {
  return <ToolComingSoonView slug="library" />;
}

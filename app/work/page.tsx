import type { Metadata } from "next";
import WorkArchive from "@/components/work/WorkArchive";

export const metadata: Metadata = {
  title: "Архив проектов",
  description:
    "Избранные проекты BoxLab: 3D и WebGL, айдентика и системы движения. Фильтрация и разборы результатов.",
};

export default function WorkPage() {
  return <WorkArchive />;
}

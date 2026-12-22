import type { Metadata } from "next";
import StudioManifesto from "@/components/studio/StudioManifesto";
import Playground from "@/components/studio/Playground";
import BriefForm from "@/components/studio/BriefForm";
import Marquee from "@/components/ui/Marquee";

export const metadata: Metadata = {
  title: "Студия и интерактивная лаборатория",
  description:
    "Манифест BoxLab, интерактивная лаборатория WebGL с управлением шейдером в реальном времени и форма брифа.",
};

export default function StudioPage() {
  return (
    <>
      <div className="bg-[#070709]/82 backdrop-blur-[2px]">
        <StudioManifesto />
      </div>
      <Marquee items={["Живой материал", "Управление шейдером", "Хром, стекло и обсидиан"]} />
      <Playground />
      <div className="bg-[#070709]/92 backdrop-blur-md">
        <BriefForm />
      </div>
    </>
  );
}

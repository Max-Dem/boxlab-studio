import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import HorizontalShowcase from "@/components/home/HorizontalShowcase";
import ServicesSection from "@/components/home/ServicesSection";
import Marquee from "@/components/ui/Marquee";

export const metadata: Metadata = {
  title: "Дизайн, 3D и WebGL студия",
  description:
    "BoxLab создаёт живые цифровые системы: креативная режиссура, процедурный WebGL, шейдеры на GLSL и кинетическая типографика.",
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee
        items={[
          "Креативная режиссура",
          "Процедурный 3D",
          "Шейдеры на GLSL",
          "Кинетическая типографика",
          "Системы движения",
        ]}
      />
      <HorizontalShowcase />
      <ServicesSection />
    </>
  );
}

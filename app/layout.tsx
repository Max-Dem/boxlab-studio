import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Onest, Space_Grotesk } from "next/font/google";
import "./globals.css";
import AppProviders from "@/components/providers/AppProviders";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

const onest = Onest({
  subsets: ["cyrillic", "latin"],
  variable: "--font-onest",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["cyrillic", "latin"],
  variable: "--font-jb-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BoxLab — студия 3D, дизайна и WebGL",
    template: "%s — BoxLab",
  },
  description:
    "BoxLab — дизайн- и 3D-студия. Проектируем сайты, айдентику, процедурную 3D-графику и шейдеры на GLSL, которые работают в реальном браузере.",
  icons: {
    icon: {
      url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icon.svg`,
      type: "image/svg+xml",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#070709",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ru"
      className={`${spaceGrotesk.variable} ${onest.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[400] focus:bg-[#CCFF00] focus:px-4 focus:py-3 focus:font-mono focus:text-xs focus:font-bold focus:text-[#070709]"
        >
          Перейти к содержанию
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}

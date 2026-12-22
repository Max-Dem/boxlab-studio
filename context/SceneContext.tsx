"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { normalizePath } from "@/lib/path";

export type SceneMode = "hero" | "services" | "work" | "case" | "studio" | "lab";
export type MaterialPreset = "chrome" | "glass" | "obsidian";

export interface LabParams {
  speed: number;
  distortion: number;
  frequency: number;
  color: string;
  metalness: number;
  roughness: number;
  transmission: number;
  preset: MaterialPreset;
}

export const DEFAULT_LAB: LabParams = {
  speed: 0.45,
  distortion: 0.34,
  frequency: 1.1,
  color: "#F2F3F0",
  metalness: 1,
  roughness: 0.1,
  transmission: 0,
  preset: "chrome",
};

interface SceneContextValue {
  mode: SceneMode;
  setMode: (mode: SceneMode) => void;
  accent: string;
  setAccent: (accent: string) => void;
  serviceIndex: number;
  setServiceIndex: (index: number) => void;
  lab: LabParams;
  labRef: MutableRefObject<LabParams>;
  updateLab: (patch: Partial<LabParams>) => void;
  resetLab: () => void;
  randomizeLab: () => void;
  dragRef: MutableRefObject<{ x: number; y: number }>;
  pulseRef: MutableRefObject<number>;
  triggerPulse: () => void;
  introComplete: boolean;
  completeIntro: () => void;
}

const SceneContext = createContext<SceneContextValue | null>(null);

export function SceneProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mode, setMode] = useState<SceneMode>("hero");
  const [accent, setAccent] = useState("#CCFF00");
  const [serviceIndex, setServiceIndex] = useState(0);
  const [lab, setLab] = useState<LabParams>(DEFAULT_LAB);
  const labRef = useRef<LabParams>({ ...DEFAULT_LAB });
  const dragRef = useRef({ x: 0, y: 0 });
  const pulseRef = useRef(0);
  const [introComplete, setIntroComplete] = useState(false);

  useEffect(() => {
    const route = normalizePath(pathname);
    if (route === "/") setMode("hero");
    else if (route === "/work") setMode("work");
    else if (route.startsWith("/work/")) setMode("case");
    else if (route === "/studio") setMode("studio");
  }, [pathname]);

  const updateLab = useCallback((patch: Partial<LabParams>) => {
    labRef.current = { ...labRef.current, ...patch };
    setLab(labRef.current);
  }, []);

  const resetLab = useCallback(() => {
    labRef.current = { ...DEFAULT_LAB };
    setLab({ ...DEFAULT_LAB });
    dragRef.current = { x: 0, y: 0 };
  }, []);

  const randomizeLab = useCallback(() => {
    const palette = ["#CCFF00", "#55D6FF", "#FF4D8D", "#B89CFF", "#FF8A3D", "#E8F0FF"];
    const next: LabParams = {
      speed: Number((0.25 + Math.random() * 1.8).toFixed(2)),
      distortion: Number((0.2 + Math.random() * 1.35).toFixed(2)),
      frequency: Number((0.9 + Math.random() * 3).toFixed(2)),
      color: palette[Math.floor(Math.random() * palette.length)],
      metalness: Number((0.75 + Math.random() * 0.25).toFixed(2)),
      roughness: Number((0.06 + Math.random() * 0.28).toFixed(2)),
      transmission: 0,
      preset: "chrome",
    };
    labRef.current = next;
    setLab(next);
  }, []);

  const triggerPulse = useCallback(() => {
    pulseRef.current = 1;
  }, []);

  const completeIntro = useCallback(() => setIntroComplete(true), []);

  const value = useMemo<SceneContextValue>(
    () => ({
      mode,
      setMode,
      accent,
      setAccent,
      serviceIndex,
      setServiceIndex,
      lab,
      labRef,
      updateLab,
      resetLab,
      randomizeLab,
      dragRef,
      pulseRef,
      triggerPulse,
      introComplete,
      completeIntro,
    }),
    [mode, accent, serviceIndex, lab, updateLab, resetLab, randomizeLab, triggerPulse, introComplete, completeIntro],
  );

  return <SceneContext.Provider value={value}>{children}</SceneContext.Provider>;
}

export function useScene() {
  const context = useContext(SceneContext);
  if (!context) throw new Error("useScene must be used within SceneProvider");
  return context;
}

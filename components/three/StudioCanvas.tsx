"use client";

import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, ChromaticAberration, EffectComposer, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { SERVICES } from "@/data/projects";
import { useScene, type SceneMode } from "@/context/SceneContext";
import {
  FLOOR_FRAGMENT,
  FLOOR_VERTEX,
  LIQUID_NORMAL_CHUNK,
  LIQUID_VERT_PARS,
  LIQUID_VERTEX_CHUNK,
} from "./shaders";

interface SceneTarget {
  position: [number, number, number];
  scale: number;
  camZ: number;
  camY: number;
  distortion: number;
  frequency: number;
  speed: number;
  floorOpacity: number;
}

function getSceneTarget(mode: SceneMode, isMobile: boolean, caseAccent: string): SceneTarget {
  const mobileShift = isMobile ? 0 : 1;
  switch (mode) {
    case "hero":
      return {
        position: isMobile ? [0.5, 1.35, -1.6] : [2.05, 0.05, 0],
        scale: isMobile ? 0.78 : 1.02,
        camZ: isMobile ? 6.4 : 6.2,
        camY: 0.05,
        distortion: 0.3,
        frequency: 0.85,
        speed: 0.3,
        floorOpacity: 0.13,
      };
    case "services":
      return {
        position: isMobile ? [0, 1.1, -1.2] : [1.85, 0.05, -0.6],
        scale: isMobile ? 0.7 : 0.9,
        camZ: 6,
        camY: 0,
        distortion: 0.45,
        frequency: 1.2,
        speed: 0.4,
        floorOpacity: 0.18,
      };
    case "work":
      return {
        position: isMobile ? [0, 2.45, -6.2] : [3.75, 2.05, -5.2],
        scale: isMobile ? 0.56 : 0.6,
        camZ: 7.2,
        camY: 0,
        distortion: 0.24,
        frequency: 0.9,
        speed: 0.24,
        floorOpacity: 0.045,
      };
    case "case":
      return {
        position: isMobile ? [0, 2.3, -6] : [3.6, 2.35, -5.4],
        scale: isMobile ? 0.5 : 0.56,
        camZ: 7.2,
        camY: 0,
        distortion: 0.16,
        frequency: 0.72,
        speed: 0.24,
        floorOpacity: 0.05,
      };
    case "lab":
      return {
        position: isMobile ? [0, 0.4, -0.4] : [0.95, 0.05, 0],
        scale: isMobile ? 0.72 : 0.86,
        camZ: isMobile ? 6.2 : 5.8,
        camY: 0,
        distortion: 0.4,
        frequency: 1.2,
        speed: 0.5,
        floorOpacity: 0.24,
      };
    case "studio":
    default:
      return {
        position: isMobile ? [-1.2, 1.8, -2.4] : [-2.55, 0.95, -2.2],
        scale: 0.82,
        camZ: 6.4,
        camY: 0,
        distortion: 0.28,
        frequency: 1.05,
        speed: 0.28,
        floorOpacity: 0.14,
      };
  }
  void caseAccent;
}

function LiquidSculpture({ isMobile }: { isMobile: boolean }) {
  const {
    mode,
    serviceIndex,
    accent,
    labRef,
    dragRef,
    pulseRef,
  } = useScene();

  const groupRef = useRef<THREE.Group>(null);
  const innerRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const floorMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const backdropRef = useRef<THREE.ShaderMaterial>(null);
  const backdropMeshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDistortion: { value: 0.46 },
      uFrequency: { value: 1.55 },
      uSpeed: { value: 0.52 },
    }),
    [],
  );

  const floorUniforms = useMemo(
    () => ({
      uAccent: { value: new THREE.Color("#CCFF00") },
      uTime: { value: 0 },
      uOpacity: { value: 0.24 },
    }),
    [],
  );

  const backdropUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#6EE7FF") },
      uBg: { value: new THREE.Color("#070709") },
      uIntensity: { value: 0 },
    }),
    [],
  );

  const targetColor = useMemo(() => new THREE.Color(), []);
  const limeColor = useMemo(() => new THREE.Color("#CCFF00"), []);
  const chromeColor = useMemo(() => new THREE.Color("#E8ECF2"), []);

  const particleGeometry = useMemo(() => {
    const count = isMobile ? 650 : 1600;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 3.1 + Math.random() * 7.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.72;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      particleGeometry.dispose();
    };
  }, [particleGeometry]);

  const onBeforeCompile = useMemo(
    () => (shader: THREE.WebGLProgramParametersWithUniforms) => {
      shader.uniforms.uTime = uniforms.uTime;
      shader.uniforms.uDistortion = uniforms.uDistortion;
      shader.uniforms.uFrequency = uniforms.uFrequency;
      shader.uniforms.uSpeed = uniforms.uSpeed;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${LIQUID_VERT_PARS}`)
        .replace("#include <beginnormal_vertex>", LIQUID_NORMAL_CHUNK)
        .replace("#include <begin_vertex>", LIQUID_VERTEX_CHUNK);
    },
    [uniforms],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const isLab = mode === "lab";
    const lab = labRef.current;
    const service = SERVICES[serviceIndex] ?? SERVICES[0];
    const target = getSceneTarget(mode, isMobile, accent);

    const speed = isLab ? lab.speed : mode === "services" ? service.speed : target.speed;
    const distortion = isLab ? lab.distortion : mode === "services" ? service.distortion : target.distortion;
    const frequency = isLab ? lab.frequency : mode === "services" ? service.distortion * 0.7 + 0.85 : target.frequency;

    uniforms.uTime.value = time;
    uniforms.uDistortion.value = THREE.MathUtils.damp(uniforms.uDistortion.value, distortion, 3, dt);
    uniforms.uFrequency.value = THREE.MathUtils.damp(uniforms.uFrequency.value, frequency, 3, dt);
    uniforms.uSpeed.value = THREE.MathUtils.damp(uniforms.uSpeed.value, speed, 3, dt);

    const pulse = pulseRef.current;
    pulseRef.current = Math.max(0, pulse - dt * 1.8);

    const group = groupRef.current;
    const inner = innerRef.current;
    const material = materialRef.current;

    if (group) {
      const targetPos = new THREE.Vector3(...target.position);
      group.position.x = THREE.MathUtils.damp(group.position.x, targetPos.x, 2.4, dt);
      group.position.y = THREE.MathUtils.damp(group.position.y, targetPos.y + Math.sin(time * 0.6) * 0.08, 2.4, dt);
      group.position.z = THREE.MathUtils.damp(group.position.z, targetPos.z, 2.4, dt);
      const scale = target.scale + pulse * 0.12;
      group.scale.setScalar(THREE.MathUtils.damp(group.scale.x, scale, 2.8, dt));
    }

    if (inner) {
      const pointerX = isMobile ? 0 : state.pointer.x;
      const pointerY = isMobile ? 0 : state.pointer.y;
      const dragX = isLab ? dragRef.current.x : 0;
      const dragY = isLab ? dragRef.current.y : 0;
      inner.rotation.y = THREE.MathUtils.damp(inner.rotation.y, time * speed * 0.18 + pointerX * 0.45 + dragX, 3.5, dt);
      inner.rotation.x = THREE.MathUtils.damp(inner.rotation.x, pointerY * -0.32 + dragY + Math.sin(time * 0.23) * 0.12, 3.5, dt);
      inner.rotation.z = Math.sin(time * 0.17) * 0.1;
    }

    if (material) {
      const activeAccent = isLab ? lab.color : mode === "services" ? service.accent : accent;
      targetColor.set(activeAccent);
      const chromeMix = mode === "hero" ? 0.94 : isLab && lab.preset !== "glass" ? 0.62 : 0.84;
      const tintColor = chromeColor.clone().lerp(targetColor, 1 - chromeMix);
      if (isLab && lab.preset === "glass") {
        tintColor.set("#FFFFFF").lerp(targetColor, 0.22);
      } else if (isLab && lab.preset === "obsidian") {
        tintColor.set("#232732").lerp(targetColor, 0.14);
      }
      material.color.lerp(tintColor, 1 - Math.exp(-3 * dt));

      const goalMetalness = isLab ? lab.metalness : 1;
      const goalRoughness = isLab ? lab.roughness : mode === "services" ? 0.11 : 0.12;
      const goalTransmission = isLab && lab.preset === "glass" ? 0.95 : 0;
      material.metalness = THREE.MathUtils.damp(material.metalness, goalMetalness, 4, dt);
      material.roughness = THREE.MathUtils.damp(material.roughness, goalRoughness, 4, dt);
      material.transmission = THREE.MathUtils.damp(material.transmission, goalTransmission, 4, dt);
      material.thickness = THREE.MathUtils.damp(material.thickness, goalTransmission > 0.5 ? 0.75 : 0.4, 4, dt);
      material.attenuationColor.lerp(goalTransmission > 0.5 ? targetColor : chromeColor, 1 - Math.exp(-3 * dt));
      material.attenuationDistance = THREE.MathUtils.damp(material.attenuationDistance, goalTransmission > 0.5 ? 3.5 : 10, 4, dt);
      material.ior = THREE.MathUtils.damp(material.ior, goalTransmission > 0.5 ? 1.52 : 1.45, 4, dt);
      material.clearcoat = THREE.MathUtils.damp(material.clearcoat, lab.preset === "obsidian" && isLab ? 0.2 : 1, 4, dt);
    }

    if (ringARef.current) {
      ringARef.current.rotation.x = 1.15 + Math.sin(time * 0.14) * 0.12;
      ringARef.current.rotation.y = time * 0.12;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y = time * 0.018;
      particlesRef.current.rotation.z = time * 0.008;
    }

    floorUniforms.uTime.value = time;
    floorUniforms.uOpacity.value = THREE.MathUtils.damp(floorUniforms.uOpacity.value, target.floorOpacity, 3, dt);
    floorUniforms.uAccent.value.lerp(targetColor, 1 - Math.exp(-2 * dt));

    if (backdropRef.current) {
      const goalGlow = isLab && lab.preset === "glass" ? 1 : 0;
      backdropRef.current.uniforms.uIntensity.value = THREE.MathUtils.damp(
        backdropRef.current.uniforms.uIntensity.value,
        goalGlow,
        3,
        dt,
      );
      backdropRef.current.uniforms.uColor.value.lerp(targetColor, 1 - Math.exp(-3 * dt));
      if (backdropMeshRef.current) {
        backdropMeshRef.current.visible = backdropRef.current.uniforms.uIntensity.value > 0.01;
      }
    }
    void limeColor;
    void floorMaterialRef;
  });

  return (
    <>
      <group ref={groupRef} position={[2.05, 0.05, 0]} scale={1.02}>
        <group ref={innerRef}>
          <mesh>
            <icosahedronGeometry args={[1.34, isMobile ? 40 : 72]} />
            <meshPhysicalMaterial
              ref={materialRef}
              color="#EDF1F7"
              metalness={1}
              roughness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.08}
              iridescence={0.12}
              iridescenceIOR={1.3}
              envMapIntensity={2.3}
              onBeforeCompile={onBeforeCompile}
              customProgramCacheKey={() => "boxlab-liquid-physical-v1"}
            />
          </mesh>
        </group>

        <mesh ref={backdropMeshRef} position={[0, 0, -2.6]} visible={false}>
          <planeGeometry args={[7.2, 7.2]} />
          <shaderMaterial
            ref={backdropRef}
            uniforms={backdropUniforms}
            vertexShader={`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
            fragmentShader={`
              uniform vec3 uColor;
              uniform vec3 uBg;
              uniform float uIntensity;
              varying vec2 vUv;
              void main() {
                vec2 p = (vUv - 0.5) * 2.0;
                float r = length(p);
                float mask = smoothstep(0.95, 0.42, r);
                float s1 = exp(-pow((p.x * 0.86 + p.y * 0.5 - 0.28) * 7.0, 2.0));
                float s2 = exp(-pow((p.x * 0.86 + p.y * 0.5 + 0.36) * 9.0, 2.0));
                float s3 = exp(-pow((p.x * -0.4 + p.y * 0.92 - 0.12) * 11.0, 2.0));
                float ribbons = clamp(s1 * 1.6 + s2 * 1.3 + s3 * 0.9, 0.0, 2.0) * mask;
                vec3 glowCol = mix(uColor * 1.4, vec3(1.4), 0.45);
                gl_FragColor = vec4(uBg + glowCol * ribbons * uIntensity * 2.2, 1.0);
              }
            `}
          />
        </mesh>

        <mesh ref={ringARef} rotation={[1.15, 0.2, 0.35]}>
          <torusGeometry args={[2.24, 0.0065, 12, 200]} />
          <meshBasicMaterial color="#DCE6F5" transparent opacity={0.32} depthWrite={false} />
        </mesh>
      </group>

      <points ref={particlesRef} geometry={particleGeometry}>
        <pointsMaterial size={0.022} color="#E8F0FF" transparent opacity={0.46} sizeAttenuation depthWrite={false} />
      </points>

      <mesh position={[0, -2.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[32, 32, 1, 1]} />
        <shaderMaterial
          ref={floorMaterialRef}
          uniforms={floorUniforms}
          vertexShader={FLOOR_VERTEX}
          fragmentShader={FLOOR_FRAGMENT}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

function CameraRig() {
  const { mode } = useScene();
  const { camera } = useThree();

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const isMobile = state.size.width < 768;
    const target = getSceneTarget(mode, isMobile, "");
    camera.position.x = THREE.MathUtils.damp(camera.position.x, isMobile ? 0 : state.pointer.x * 0.16, 2.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, target.camY + (isMobile ? 0 : state.pointer.y * 0.12), 2.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, target.camZ, 2.2, dt);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function PostEffects() {
  const { mode, labRef } = useScene();
  const offset = useMemo(() => new THREE.Vector2(0.0008, 0.0008), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const base = mode === "lab" ? labRef.current.distortion * 0.0012 : mode === "hero" ? 0.001 : 0.0007;
    offset.x = THREE.MathUtils.damp(offset.x, base, 3, dt);
    offset.y = THREE.MathUtils.damp(offset.y, base * 0.65, 3, dt);
  });

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom intensity={0.38} luminanceThreshold={0.86} luminanceSmoothing={0.22} mipmapBlur radius={0.62} />
      <ChromaticAberration offset={offset} />
      <Vignette eskil={false} offset={0.24} darkness={0.58} />
    </EffectComposer>
  );
}

function StudioScene({ isMobile }: { isMobile: boolean }) {
  return (
    <>
      <ambientLight intensity={0.24} />
      <directionalLight position={[5, 6, 4]} intensity={2.2} color="#ffffff" />
      <pointLight position={[-4, -2, 3]} intensity={4} color="#CCFF00" distance={12} />
      <pointLight position={[4, 3, -4]} intensity={6} color="#8ECBFF" distance={16} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={5.5} color="#ffffff" position={[0, 6, 2]} rotation={[-Math.PI / 2.4, 0, 0]} scale={[11, 3, 1]} />
        <Lightformer form="rect" intensity={4.5} color="#EAF2FF" position={[-6, 1, 3]} rotation={[0, Math.PI / 2.5, 0]} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[6, 2, 2]} rotation={[0, -Math.PI / 2.6, 0]} scale={[5, 4, 1]} />
        <Lightformer form="rect" intensity={4} color="#CCFF00" position={[4.5, -1.5, -4]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 0.6, 1]} />
        <Lightformer form="ring" intensity={2.5} color="#9CC8FF" position={[0, 2, -6]} scale={5} />
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[0, -5, 2]} rotation={[Math.PI / 2.2, 0, 0]} scale={[10, 2, 1]} />
      </Environment>

      <LiquidSculpture isMobile={isMobile} />
      <CameraRig />
      <PostEffects />
    </>
  );
}

class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

function StaticSculptureFallback() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute right-[8%] top-[16%] h-[54vmin] w-[54vmin] rounded-full bg-[radial-gradient(circle_at_32%_26%,#ffffff_0%,#aab3c4_18%,#1b1d25_45%,#ccff00_68%,#101115_82%)] opacity-80 blur-[1px] shadow-[0_0_120px_rgba(204,255,0,0.14)]" />
    </div>
  );
}

export default function StudioCanvas() {
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [supported, setSupported] = useState(true);

  useLayoutEffect(() => {
    setMounted(true);
    const media = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      {!mounted || !supported ? (
        <StaticSculptureFallback />
      ) : (
        <CanvasErrorBoundary fallback={<StaticSculptureFallback />}>
          <Canvas
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            camera={{ position: [0, 0, 6.4], fov: 40, near: 0.1, far: 60 }}
            gl={{
              antialias: !isMobile,
              alpha: true,
              powerPreference: "high-performance",
              stencil: false,
            }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.05;
            }}
          >
            <Suspense fallback={null}>
              <StudioScene isMobile={isMobile} />
            </Suspense>
            <CanvasSupportProbe onUnsupported={() => setSupported(false)} />
          </Canvas>
        </CanvasErrorBoundary>
      )}
    </div>
  );
}

function CanvasSupportProbe({ onUnsupported }: { onUnsupported: () => void }) {
  const { gl } = useThree();
  useEffect(() => {
    const handleLost = (event: Event) => {
      event.preventDefault();
      onUnsupported();
    };
    gl.domElement.addEventListener("webglcontextlost", handleLost);
    return () => gl.domElement.removeEventListener("webglcontextlost", handleLost);
  }, [gl, onUnsupported]);
  return null;
}

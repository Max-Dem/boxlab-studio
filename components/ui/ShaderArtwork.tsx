"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { Project } from "@/data/projects";
import ProjectArtwork from "./ProjectArtwork";

const VERTEX_SOURCE = `
attribute vec2 aPosition;
attribute vec2 aUv;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAGMENT_SOURCE = `
precision mediump float;
uniform sampler2D uTexture;
uniform float uTime;
uniform float uHover;
uniform vec2 uPointer;
uniform float uAspect;
varying vec2 vUv;

vec2 clampUv(vec2 uv) {
  return clamp(uv, vec2(0.002), vec2(0.998));
}

void main() {
  vec2 uv = vUv;
  vec2 delta = (uv - uPointer) * vec2(uAspect, 1.0);
  float dist = length(delta);
  float ripple = sin(dist * 22.0 - uTime * 5.2) * exp(-dist * 4.5);
  float wave = sin(uv.y * 16.0 + uTime * 3.0) * 0.012 + ripple * 0.022;
  uv.x += wave * uHover;
  uv.y += cos(uv.x * 12.0 + uTime * 2.6) * 0.009 * uHover;
  float shift = 0.004 * uHover;
  float r = texture2D(uTexture, clampUv(uv + vec2(shift, 0.0))).r;
  float g = texture2D(uTexture, clampUv(uv)).g;
  float b = texture2D(uTexture, clampUv(uv - vec2(shift, 0.0))).b;
  gl_FragColor = vec4(r, g, b, 1.0);
}
`;

interface GLState {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  texture: WebGLTexture;
  uTime: WebGLUniformLocation | null;
  uHover: WebGLUniformLocation | null;
  uPointer: WebGLUniformLocation | null;
  uAspect: WebGLUniformLocation | null;
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function ShaderArtwork({
  project,
  variant = 0,
  className = "",
}: {
  project: Project;
  variant?: number;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const glStateRef = useRef<GLState | null>(null);
  const rafRef = useRef<number>(0);
  const hoverRef = useRef(0);
  const targetHoverRef = useRef(0);
  const pointerRef = useRef({ x: 0.5, y: 0.5 });
  const textureReadyRef = useRef(false);
  const mountedRef = useRef(true);
  const loadingRef = useRef(false);
  const [canvasActive, setCanvasActive] = useState(false);

  const releaseGL = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    textureReadyRef.current = false;
    loadingRef.current = false;
    hoverRef.current = 0;
    const state = glStateRef.current;
    if (state) {
      const ext = state.gl.getExtension("WEBGL_lose_context");
      state.gl.deleteTexture(state.texture);
      state.gl.deleteBuffer(state.buffer);
      state.gl.deleteProgram(state.program);
      ext?.loseContext();
      glStateRef.current = null;
    }
    if (mountedRef.current) setCanvasActive(false);
  }, []);

  const drawFrame = useCallback(() => {
    const state = glStateRef.current;
    const canvas = canvasRef.current;
    if (!state || !canvas || !mountedRef.current || !textureReadyRef.current) {
      rafRef.current = 0;
      return;
    }

    hoverRef.current += (targetHoverRef.current - hoverRef.current) * 0.14;
    const active = targetHoverRef.current > 0 || hoverRef.current > 0.004;

    if (active) {
      const { gl, program } = state;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.043, 0.047, 0.063, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, state.texture);
      gl.uniform1f(state.uTime, performance.now() * 0.001);
      gl.uniform1f(state.uHover, hoverRef.current);
      gl.uniform2f(state.uPointer, pointerRef.current.x, pointerRef.current.y);
      gl.uniform1f(state.uAspect, canvas.width / Math.max(1, canvas.height));
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      setCanvasActive(true);
    }

    if (active) {
      rafRef.current = requestAnimationFrame(drawFrame);
    } else {
      rafRef.current = 0;
      releaseGL();
    }
  }, [releaseGL]);

  const ensureLoop = useCallback(() => {
    if (!rafRef.current && textureReadyRef.current) {
      rafRef.current = requestAnimationFrame(drawFrame);
    }
  }, [drawFrame]);

  const initWebGL = useCallback(() => {
    if (glStateRef.current) {
      ensureLoop();
      return;
    }
    if (loadingRef.current) return;
    const canvas = canvasRef.current;
    const svg = svgRef.current;
    if (!canvas || !svg) return;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) return;

    loadingRef.current = true;
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
    const program = gl.createProgram();
    const buffer = vs && fs ? gl.createBuffer() : null;
    const texture = gl.createTexture();

    if (!vs || !fs || !program || !buffer || !texture) {
      releaseGL();
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      releaseGL();
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 0, 0, 1, -1, 1, 0, -1, 1, 0, 1, -1, 1, 0, 1, 1, -1, 1, 0, 1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const positionLoc = gl.getAttribLocation(program, "aPosition");
    const uvLoc = gl.getAttribLocation(program, "aUv");
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(uvLoc);
    gl.vertexAttribPointer(uvLoc, 2, gl.FLOAT, false, 16, 8);

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    glStateRef.current = {
      gl,
      program,
      buffer,
      texture,
      uTime: gl.getUniformLocation(program, "uTime"),
      uHover: gl.getUniformLocation(program, "uHover"),
      uPointer: gl.getUniformLocation(program, "uPointer"),
      uAspect: gl.getUniformLocation(program, "uAspect"),
    };

    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "1200");
    clone.setAttribute("height", "900");
    clone.removeAttribute("class");
    const markup = new XMLSerializer().serializeToString(clone);
    const image = new Image();
    image.onload = () => {
      const current = glStateRef.current;
      if (!mountedRef.current || !current || current.gl !== gl || targetHoverRef.current === 0) {
        loadingRef.current = false;
        if (current && targetHoverRef.current === 0) releaseGL();
        return;
      }
      canvas.width = 1200;
      canvas.height = 900;
      gl.bindTexture(gl.TEXTURE_2D, current.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      textureReadyRef.current = true;
      loadingRef.current = false;
      ensureLoop();
    };
    image.onerror = () => {
      loadingRef.current = false;
      releaseGL();
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  }, [ensureLoop, releaseGL]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      releaseGL();
    };
  }, [releaseGL]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      releaseGL();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [releaseGL]);

  const onPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    targetHoverRef.current = 1;
    initWebGL();
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    pointerRef.current = {
      x: (event.clientX - rect.left) / rect.width,
      y: 1 - (event.clientY - rect.top) / rect.height,
    };
  };

  const onPointerLeave = () => {
    targetHoverRef.current = 0;
    ensureLoop();
  };

  return (
    <div
      ref={wrapperRef}
      onPointerEnter={onPointerEnter}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`relative overflow-hidden bg-[#0B0C10] ${className}`}
    >
      <ProjectArtwork ref={svgRef} project={project} variant={variant} className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${canvasActive ? "opacity-100" : "opacity-0"}`}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_58%,rgba(7,7,9,0.62)_100%)]" />
    </div>
  );
}

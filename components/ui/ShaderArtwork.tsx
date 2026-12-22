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

void main() {
  vec2 uv = vUv;
  vec2 delta = (uv - uPointer) * vec2(uAspect, 1.0);
  float dist = length(delta);
  float ripple = sin(dist * 22.0 - uTime * 5.2) * exp(-dist * 4.5);
  float wave = sin(uv.y * 16.0 + uTime * 3.0) * 0.018 + ripple * 0.026;
  uv.x += wave * uHover;
  uv.y += cos(uv.x * 12.0 + uTime * 2.6) * 0.012 * uHover;
  float shift = (0.004 + 0.008 * uHover) * uHover;
  float r = texture2D(uTexture, uv + vec2(shift, 0.0)).r;
  float g = texture2D(uTexture, uv).g;
  float b = texture2D(uTexture, uv - vec2(shift, 0.0)).b;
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
  const [canvasActive, setCanvasActive] = useState(false);

  const drawFrame = useCallback(() => {
    const state = glStateRef.current;
    const canvas = canvasRef.current;
    if (!state || !canvas || !mountedRef.current) return;

    hoverRef.current += (targetHoverRef.current - hoverRef.current) * 0.11;
    if (targetHoverRef.current > 0) setCanvasActive(true);
    const time = performance.now() * 0.001;
    const { gl, program } = state;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state.texture);

    gl.uniform1f(state.uTime, time);
    gl.uniform1f(state.uHover, hoverRef.current);
    gl.uniform2f(state.uPointer, pointerRef.current.x, pointerRef.current.y);
    gl.uniform1f(state.uAspect, canvas.width / Math.max(1, canvas.height));
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (targetHoverRef.current > 0 || hoverRef.current > 0.004) {
      rafRef.current = requestAnimationFrame(drawFrame);
    } else {
      rafRef.current = 0;
      setCanvasActive(false);
    }
  }, []);

  const ensureLoop = useCallback(() => {
    if (!rafRef.current && textureReadyRef.current) {
      rafRef.current = requestAnimationFrame(drawFrame);
    }
  }, [drawFrame]);

  const initWebGL = useCallback((): boolean => {
    if (glStateRef.current) return true;
    const canvas = canvasRef.current;
    const svg = svgRef.current;
    if (!canvas || !svg) return false;

    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) return false;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
    if (!vs || !fs) return false;

    const program = gl.createProgram();
    if (!program) return false;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return false;
    }

    const buffer = gl.createBuffer();
    const texture = gl.createTexture();
    if (!buffer || !texture) return false;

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
      if (!mountedRef.current || !glStateRef.current) return;
      canvas.width = 1200;
      canvas.height = 900;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      textureReadyRef.current = true;
      ensureLoop();
    };
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    return true;
  }, [ensureLoop, variant]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cancelAnimationFrame(rafRef.current);
      const state = glStateRef.current;
      if (state) {
        state.gl.deleteTexture(state.texture);
        state.gl.deleteBuffer(state.buffer);
        state.gl.deleteProgram(state.program);
        state.gl.getExtension("WEBGL_lose_context")?.loseContext();
        glStateRef.current = null;
      }
    };
  }, []);

  const onPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    initWebGL();
    targetHoverRef.current = 1;
    ensureLoop();
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return;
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

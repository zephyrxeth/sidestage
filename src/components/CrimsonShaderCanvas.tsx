"use client";

import { useEffect, useRef, type MutableRefObject } from "react";

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_ptr;
uniform float u_surge;
uniform float u_intensity;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.04;
    a *= 0.5;
  }
  return v;
}

float ign(vec2 px) {
  return fract(52.9829189 * fract(0.06711056 * px.x + 0.00583715 * px.y));
}

void main() {
  float cell = mix(2.0, 5.0, u_surge);
  vec2 ci = floor(gl_FragCoord.xy / cell);
  vec2 uv = (ci + 0.5) * cell / u_res;
  float aspect = u_res.x / max(u_res.y, 1.0);

  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.2;
  vec2 ptr = (u_ptr - 0.5) * vec2(aspect, 1.0) * 2.2;
  float dist = length(p - ptr);

  float ripple = sin(dist * 10.0 - u_time * 4.2) * exp(-dist * 2.1) * 0.28;
  p += normalize(p - ptr + vec2(0.0001)) * (ripple + u_surge * 0.65);

  float t = u_time * 0.16;
  vec2 q = vec2(fbm(p + vec2(t, -t * 0.7)), fbm(p + vec2(-t * 0.8, t * 1.1)));
  vec2 r = vec2(
    fbm(p + 2.4 * q + vec2(1.7, 9.2) + 0.18 * t),
    fbm(p + 2.4 * q + vec2(8.3, 2.8) - 0.14 * t)
  );
  float f = fbm(p + (2.4 + u_surge * 2.8) * r);

  float glow = exp(-dist * 1.55) * 0.52;
  float field = clamp((f * f * 1.45 + glow + u_surge * 0.42) * u_intensity, 0.0, 1.35);

  float d = ign(ci);
  float scan = mod(gl_FragCoord.y, 4.0) < 1.0 ? 0.82 : 1.0;
  float s = field * 3.0;
  float lvl = floor(s) + step(d, fract(s));

  vec3 cVoid = vec3(0.020, 0.016, 0.018);
  vec3 cOxblood = vec3(0.24, 0.008, 0.024);
  vec3 cCrimson = vec3(0.753, 0.125, 0.118); // footer sky red #C0201E
  vec3 cHot = vec3(1.0, 0.22, 0.16);

  vec3 col = lvl < 0.5 ? cVoid : (lvl < 1.5 ? cOxblood : (lvl < 2.5 ? cCrimson : cHot));
  col *= scan;

  float vig = smoothstep(1.55, 0.28, length((uv - 0.5) * vec2(1.15, 1.05)));
  col = mix(cVoid, col, vig);

  gl_FragColor = vec4(col, 1.0);
}
`;

export default function CrimsonShaderCanvas({
  className = "",
  intensity = 1,
  surgeRef,
}: {
  className?: string;
  intensity?: number;
  surgeRef?: MutableRefObject<number>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    function compile(type: number, source: string) {
      if (!gl) return null;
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

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uPtr = gl.getUniformLocation(program, "u_ptr");
    const uSurge = gl.getUniformLocation(program, "u_surge");
    const uIntensity = gl.getUniformLocation(program, "u_intensity");

    let width = 1;
    let height = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width * dpr));
      height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };
    resize();

    // keep the render surface in sync with the canvas's layout size: re-measure on every
    // content-box change, plus once after the first frame and once fonts have loaded
    let disposed = false;
    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(canvas);
    const settleRaf = window.requestAnimationFrame(() => resize());
    document.fonts?.ready.then(() => {
      if (!disposed) resize();
    });

    let targetX = 0.62;
    let targetY = 0.52;
    let curX = 0.62;
    let curY = 0.52;
    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
      targetY = Math.min(1, Math.max(0, 1 - (event.clientY - rect.top) / rect.height));
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", resize);

    let visible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    let rafId = 0;
    const start = performance.now();
    const render = (now: number) => {
      rafId = window.requestAnimationFrame(render);
      if (!visible || document.hidden) return;
      curX += (targetX - curX) * 0.08;
      curY += (targetY - curY) * 0.08;
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform2f(uPtr, curX, curY);
      gl.uniform1f(uSurge, surgeRef ? surgeRef.current : 0);
      gl.uniform1f(uIntensity, intensity);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.cancelAnimationFrame(settleRaf);
      resizeObserver.disconnect();
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", resize);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [intensity, surgeRef]);

  return (
    <div className={`crimson-shader-wrap ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} className="crimson-shader-canvas" />
    </div>
  );
}

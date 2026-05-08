import { useEffect, useRef } from 'react';

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

uniform float u_time;
uniform vec2 u_res;
uniform float u_goldIntensity;
uniform float u_flowSpeed;
uniform vec2 u_mouse;

#define PI 3.14159265359
#define TAU 6.28318530718

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p, int octaves) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 8; i++) {
    if (i >= octaves) break;
    v += a * vnoise(p);
    p = rot * p * 2.05 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float warpedFbm(vec2 p, float t) {
  vec2 q = vec2(fbm(p + t * 0.02, 4), fbm(p + vec2(5.2, 1.3) + t * 0.015, 4));
  vec2 finalP = p + vec2(q.x * 1.8, q.y * 1.5) + vec2(1.7, 9.2);
  return fbm(finalP, 5);
}

vec2 veinField(vec2 p, float t, float seed) {
  float angle = 0.7 + seed * 0.3;
  float ca = cos(angle);
  float sa = sin(angle);
  vec2 rp = vec2(ca * p.x + sa * p.y, -sa * p.x + ca * p.y);
  rp += vec2(seed * 50.0, seed * 30.0);
  float n1 = fbm(rp * 1.5 + t * vec2(0.3, 0.1), 5);
  float n2 = fbm(rp * 3.0 + t * vec2(-0.2, 0.4) + vec2(10.0, 20.0), 4);
  float veins = smoothstep(0.35, 0.0, abs(n1 - 0.5)) * 0.5 + smoothstep(0.25, 0.0, abs(n2 - 0.5)) * 0.5;
  float widthMask = smoothstep(0.4, 0.0, abs(n1 - 0.5));
  return vec2(veins, widthMask);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  float t = u_time * u_flowSpeed;

  vec2 mouseShift = vec2(0.0);
  float mouseGlow = 0.0;
  if (u_mouse.x > 0.0) {
    vec2 mUV = (u_mouse / u_res - 0.5) * vec2(aspect, 1.0);
    float mouseDist = length(p - mUV);
    mouseShift = (p - mUV) * 0.15 / (mouseDist + 0.1);
    mouseGlow = 0.06 / (mouseDist * mouseDist + 0.01);
    mouseGlow *= exp(-mouseDist * mouseDist * 8.0);
  }

  vec2 wp = p + mouseShift;
  float dist = length(wp);
  float angle = atan(wp.y, wp.x);

  vec2 flowField = 0.2 * vec2(cos(angle + 0.5), sin(angle + 0.5)) / (dist + 0.3);

  vec2 ap = wp + flowField * t * 0.3;
  vec2 dp = wp * 2.5 + vec2(t * 0.1, t * 0.05);

  float v1 = warpedFbm(ap * 1.2 + vec2(100.0, 200.0), t);
  float v2 = warpedFbm(ap * 1.8 + vec2(300.0, 400.0), t * 0.8);
  float v3 = warpedFbm(ap * 2.5 + vec2(500.0, 100.0), t * 1.2);

  vec2 vein1 = veinField(dp, t * 0.4, 0.0);
  vec2 vein2 = veinField(dp * 1.3 + vec2(t * 0.15, 0.0), t * 0.35, 0.618);
  vec2 vein3 = veinField(dp * 0.8 + vec2(0.0, t * 0.12), t * 0.5, 0.382);

  float veinMask = max(max(vein1.x, vein2.x * 0.8), vein3.x * 0.6);
  float widthMask = max(max(vein1.y, vein2.y), vein3.y);
  float bump = pow(v1, 3.0) * 1.5;
  float crack = smoothstep(0.2, 0.6, v2) * smoothstep(0.8, 0.4, v2);
  float folds = smoothstep(0.3, 0.7, v3) * 0.3;
  float surface = bump + crack + folds;

  float pullIn = smoothstep(0.0, 0.6, dist);
  veinMask *= 0.4 + 0.6 * pullIn;
  widthMask *= 0.5 + 0.5 * pullIn;

  vec3 baseDark = vec3(0.015, 0.014, 0.012) * 0.8;
  vec3 midDark = vec3(0.025, 0.022, 0.018);
  vec3 col = mix(baseDark, midDark, smoothstep(0.0, 0.5, dist));

  col += vec3(0.008, 0.007, 0.006) * surface;
  col += vec3(0.012, 0.010, 0.008) * veinMask * 0.5;
  col += vec3(0.015, 0.013, 0.010) * crack * veinMask;

  float veinLight = veinMask * (0.8 + 0.2 * sin(t * 0.5));
  col += vec3(0.04, 0.03, 0.02) * veinLight * 0.5;

  float outerGold = smoothstep(0.7, 1.0, dist) * (0.5 + 0.5 * sin(angle * 3.0 + t * 0.2));
  col += vec3(0.10, 0.075, 0.03) * outerGold * (1.0 - veinMask);

  float goldVeins = veinMask * veinMask * widthMask;
  float goldGlow = goldVeins * 0.5 * (0.8 + 0.2 * sin(t * 0.8 + dist * 4.0));
  col += vec3(0.25, 0.19, 0.08) * goldGlow * u_goldIntensity;
  col += vec3(0.15, 0.12, 0.06) * goldVeins * 0.3 * u_goldIntensity;

  float centerGold = exp(-dist * dist * 3.0) * (0.5 + 0.5 * sin(t * 0.3)) * 0.4;
  col += vec3(0.20, 0.16, 0.07) * centerGold * u_goldIntensity;

  col += vec3(0.30, 0.25, 0.12) * mouseGlow * u_goldIntensity;

  col *= smoothstep(1.0, 0.4, dist);
  col = col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14);
  col *= 0.7 + 0.3 * pow(1.0 - smoothstep(0.3, 1.2, dist), 2.0);

  gl_FragColor = vec4(pow(col, vec3(0.95, 0.98, 1.05)), 1.0);
}
`;

export default function FrontierMatrix() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1, y: -1 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;

    // Compile shader
    function compileShader(src: string, type: number) {
      const shader = gl!.createShader(type)!;
      gl!.shaderSource(shader, src);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
        console.error(gl!.getShaderInfoLog(shader));
        gl!.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vs = compileShader(VERT, gl.VERTEX_SHADER);
    const fs = compileShader(FRAG, gl.FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    // Fullscreen triangle
    const verts = new Float32Array([-1, -1, 3, -1, -1, 3]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    // Uniforms
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRes = gl.getUniformLocation(program, 'u_res');
    const uGold = gl.getUniformLocation(program, 'u_goldIntensity');
    const uFlow = gl.getUniformLocation(program, 'u_flowSpeed');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');

    gl.uniform1f(uGold, 1.2);
    gl.uniform1f(uFlow, 0.4);

    function resize() {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      canvas!.width = canvas!.clientWidth * dpr;
      canvas!.height = canvas!.clientHeight * dpr;
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      gl!.uniform2f(uRes, canvas!.width, canvas!.height);
    }
    resize();
    window.addEventListener('resize', resize);

    // Mouse
    const onMouseMove = (e: MouseEvent) => {
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      mouseRef.current.x = e.clientX * dpr;
      mouseRef.current.y = (canvas!.clientHeight - e.clientY) * dpr;
    };
    window.addEventListener('mousemove', onMouseMove);

    const onMouseLeave = () => {
      mouseRef.current.x = -1;
      mouseRef.current.y = -1;
    };
    window.addEventListener('mouseleave', onMouseLeave);

    let startTime = performance.now();
    function render() {
      const t = (performance.now() - startTime) / 1000;
      gl!.uniform1f(uTime, t);
      gl!.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      rafRef.current = requestAnimationFrame(render);
    }
    rafRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
      }}
    />
  );
}

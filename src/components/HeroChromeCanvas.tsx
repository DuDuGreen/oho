import { useEffect, useRef, useState } from 'react'
import { ChromeDock } from './ChromeDock'
import { assetUrl } from '../lib/navigation'

const VERT_SHADER = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

// Crisp 3D raymarched smin liquid-chrome metaballs
const METABALL_FRAG_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uMouseVel;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

vec3 sampleEnv(vec3 R, float time) {
  vec3 dir = normalize(R);
  vec3 col = mix(vec3(0.012, 0.012, 0.026), vec3(0.042, 0.046, 0.082), smoothstep(-0.4, 0.85, dir.y));

  float band1 = smoothstep(0.73, 0.81, sin(dir.y * 5.2 + dir.x * 2.4 + time * 0.25));
  float band2 = smoothstep(0.81, 0.89, cos(dir.x * 4.5 - dir.y * 3.1 - time * 0.18));
  float crispTop = smoothstep(0.56, 0.68, dir.y) * smoothstep(0.30, 0.56, 1.0 - abs(dir.x - 0.14));

  col += vec3(0.95, 0.97, 1.0) * band1 * 1.0;
  col += vec3(0.75, 0.82, 0.98) * band2 * 0.62;
  col += vec3(1.0) * crispTop * 0.95;

  float violetRim = pow(max(0.0, dot(dir, normalize(vec3(-0.78, -0.42, 0.45)))), 3.2);
  col += vec3(0.48, 0.0, 1.0) * violetRim * 1.25;

  float limeRim = pow(max(0.0, dot(dir, normalize(vec3(0.84, 0.52, 0.28)))), 7.5);
  col += vec3(0.78, 1.0, 0.0) * limeRim * 1.1;

  float horizon = exp(-abs(dir.y + 0.07 * sin(dir.x * 3.0 + time * 0.4)) * 22.0);
  col += vec3(0.90, 0.94, 1.0) * horizon * 0.72;

  return col;
}

float distRayToPoint(vec3 ro, vec3 rd, vec3 c) {
  vec3 oc = c - ro;
  float proj = max(dot(oc, rd), 0.0);
  return length(oc - rd * proj);
}

float mapBubbles(vec3 p, vec3 c0, vec3 c1, vec3 c2, vec3 c3, vec3 c4, vec3 c5, float r5) {
  float d = length(p - c0) - 0.34;
  d = smin(d, length(p - c1) - 0.37, 0.45);
  d = smin(d, length(p - c2) - 0.28, 0.40);
  d = smin(d, length(p - c3) - 0.32, 0.44);
  d = smin(d, length(p - c4) - 0.25, 0.40);
  d = smin(d, length(p - c5) - r5, 0.44);
  float t = uTime * 0.62;
  d += sin(p.x * 5.0 + t * 1.8) * sin(p.y * 4.2 - t * 1.4) * 0.014;
  return d;
}

vec3 calcNormal(vec3 p, vec3 c0, vec3 c1, vec3 c2, vec3 c3, vec3 c4, vec3 c5, float r5) {
  vec2 e = vec2(0.0018, -0.0018);
  return normalize(
    e.xyy * mapBubbles(p + e.xyy, c0, c1, c2, c3, c4, c5, r5) +
    e.yyx * mapBubbles(p + e.yyx, c0, c1, c2, c3, c4, c5, r5) +
    e.yxy * mapBubbles(p + e.yxy, c0, c1, c2, c3, c4, c5, r5) +
    e.xxx * mapBubbles(p + e.xxx, c0, c1, c2, c3, c4, c5, r5)
  );
}

void main() {
  vec2 aspectUv = (vUv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  float t = uTime * 0.62;

  vec3 mousePos = vec3(uMouse.x * 1.85, uMouse.y * 1.05, 0.25);
  vec3 c0 = vec3(sin(t * 0.9) * 1.45, cos(t * 0.7) * 0.58 + 0.15, sin(t * 0.5) * 0.45 - 0.55);
  vec3 c1 = vec3(cos(t * 0.68) * 1.65, sin(t * 0.85) * 0.62 - 0.15, cos(t * 0.4) * 0.5 - 0.45);
  vec3 c2 = vec3(sin(t * 0.52 + 2.1) * 1.25, cos(t * 0.62 + 1.1) * 0.78, -0.7 + sin(t * 0.7) * 0.35);
  vec3 c3 = vec3(cos(t * 0.77 + 3.8) * 1.85, sin(t * 0.55 + 2.4) * 0.72, -0.65 + cos(t * 0.6) * 0.35);
  vec3 c4 = vec3(sin(t * 1.05 + 4.9) * 0.95, cos(t * 0.92 + 0.4) * 0.82, -0.85);
  vec3 c5 = mix(vec3(-0.35, -0.25, -0.3), mousePos * vec3(0.75, 0.75, 1.0), 0.58);
  float r5 = 0.23 + min(uMouseVel * 0.08, 0.12);

  vec3 ro = vec3(uMouse.x * 0.12, uMouse.y * 0.08, 2.75);
  vec3 rd = normalize(vec3(aspectUv, -1.65));

  float closestRay = min(
    min(distRayToPoint(ro, rd, c0) - 0.65, distRayToPoint(ro, rd, c1) - 0.68),
    min(
      min(distRayToPoint(ro, rd, c2) - 0.58, distRayToPoint(ro, rd, c3) - 0.62),
      min(distRayToPoint(ro, rd, c4) - 0.55, distRayToPoint(ro, rd, c5) - (r5 + 0.34))
    )
  );
  if (closestRay > 0.08) {
    fragColor = vec4(0.0);
    return;
  }

  float tRay = 1.6;
  float minD = 99.0;
  float minT = tRay;
  bool hit = false;

  for (int i = 0; i < 28; i++) {
    vec3 p = ro + rd * tRay;
    float d = mapBubbles(p, c0, c1, c2, c3, c4, c5, r5);
    if (d < minD) {
      minD = d;
      minT = tRay;
    }
    if (d < 0.002) {
      hit = true;
      break;
    }
    if (tRay > 4.6) break;
    tRay += d * 0.95;
  }

  float aa = smoothstep(0.0085, 0.0012, minD);
  if (aa < 0.005) {
    fragColor = vec4(0.0);
    return;
  }

  vec3 pHit = ro + rd * (hit ? tRay : minT);
  vec3 N = calcNormal(pHit, c0, c1, c2, c3, c4, c5, r5);
  vec3 V = -rd;
  vec3 R = reflect(-V, N);
  vec3 env = sampleEnv(R, uTime);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  vec3 L1 = normalize(vec3(-0.38 + uMouse.x * 0.45, 0.78 + uMouse.y * 0.35, 0.85));
  vec3 L2 = normalize(vec3(0.72, -0.35, 0.55));
  float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 90.0);
  float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 48.0);

  vec3 bCol = env * vec3(0.95, 0.97, 1.0) * 1.06;
  bCol += vec3(1.0) * spec1 * 1.3;
  bCol += vec3(0.48, 0.0, 1.0) * spec2 * 0.5;
  bCol += vec3(0.78, 1.0, 0.0) * pow(fresnel, 1.5) * 0.32;
  bCol += vec3(0.48, 0.0, 1.0) * fresnel * 0.45;

  float depthFade = smoothstep(4.8, 1.6, hit ? tRay : minT);
  bCol = bCol / (bCol + vec3(0.55)) * 1.48;

  // Bottom dissolve done right inside shader (zero compositor mask pass)
  float bottomFade = smoothstep(0.0, 0.25, vUv.y);
  float outA = aa * 0.92 * depthFade * bottomFade;
  fragColor = vec4(bCol * outA, outA);
}
`

// Tight-bounds transparent WebGL2 shader for the OHO 3D liquid-chrome owl sculpture
// Uses the exact same obsidian-chrome sampleEnv() palette as METABALL_FRAG_SHADER so the owl belongs in the scene
const LOGO_FRAG_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform float uTime;
uniform vec2 uMouse;
uniform sampler2D uLogo;
uniform float uLogoReady;
uniform vec4 uRipples[4];

vec3 sampleOwlEnv(vec3 R, float time) {
  vec3 dir = normalize(R);
  vec3 col = mix(vec3(0.012, 0.012, 0.026), vec3(0.042, 0.046, 0.082), smoothstep(-0.4, 0.85, dir.y));

  float band1 = smoothstep(0.73, 0.81, sin(dir.y * 5.2 + dir.x * 2.4 + time * 0.25));
  float band2 = smoothstep(0.81, 0.89, cos(dir.x * 4.5 - dir.y * 3.1 - time * 0.18));
  float crispTop = smoothstep(0.56, 0.68, dir.y) * smoothstep(0.30, 0.56, 1.0 - abs(dir.x - 0.14));

  col += vec3(0.95, 0.97, 1.0) * band1 * 1.0;
  col += vec3(0.75, 0.82, 0.98) * band2 * 0.62;
  col += vec3(1.0) * crispTop * 0.95;

  float violetRim = pow(max(0.0, dot(dir, normalize(vec3(-0.78, -0.42, 0.45)))), 3.2);
  col += vec3(0.48, 0.0, 1.0) * violetRim * 1.25;

  float limeRim = pow(max(0.0, dot(dir, normalize(vec3(0.84, 0.52, 0.28)))), 7.5);
  col += vec3(0.78, 1.0, 0.0) * limeRim * 1.1;

  float horizon = exp(-abs(dir.y + 0.07 * sin(dir.x * 3.0 + time * 0.4)) * 22.0);
  col += vec3(0.90, 0.94, 1.0) * horizon * 0.72;

  return col;
}

vec3 shadeLiquidChrome(vec3 N, vec3 V, float time) {
  vec3 R = reflect(-V, N);
  vec3 env = sampleOwlEnv(R, time);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

  vec3 L1 = normalize(vec3(-0.38 + uMouse.x * 0.45, 0.78 + uMouse.y * 0.35, 0.85));
  vec3 L2 = normalize(vec3(0.72, -0.35, 0.55));
  float spec1 = pow(max(dot(N, normalize(L1 + V)), 0.0), 90.0);
  float spec2 = pow(max(dot(N, normalize(L2 + V)), 0.0), 48.0);

  vec3 outCol = env * vec3(0.95, 0.97, 1.0) * 1.06;
  outCol += vec3(1.0) * spec1 * 1.3;
  outCol += vec3(0.48, 0.0, 1.0) * spec2 * 0.5;
  outCol += vec3(0.78, 1.0, 0.0) * pow(fresnel, 1.5) * 0.32;
  outCol += vec3(0.48, 0.0, 1.0) * fresnel * 0.45;
  return outCol;
}

void main() {
  if (uLogoReady < 0.5) {
    fragColor = vec4(0.0);
    return;
  }

  float breath = 1.0 + 0.014 * sin(uTime * 1.9);
  vec2 localUv = (vUv - 0.5) / (0.94 * breath) + 0.5;
  localUv -= uMouse * 0.014;

  vec2 rippleNormalOffset = vec2(0.0);
  vec2 rippleUvOffset = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 rip = uRipples[i];
    if (rip.w > 0.001) {
      float age = uTime - rip.z;
      if (age >= 0.0 && age < 2.4) {
        vec2 delta = (localUv - rip.xy) * vec2(1.2308, 1.0);
        float dist = length(delta);
        float wave = sin(dist * 30.0 - age * 13.0) * exp(-age * 2.1) * exp(-dist * 3.8);
        vec2 dir = dist > 0.001 ? delta / dist : vec2(0.0);
        rippleNormalOffset += dir * wave * rip.w * 0.55;
        rippleUvOffset += dir * wave * rip.w * 0.012;
      }
    }
  }

  vec2 sampleUv = localUv + rippleUvOffset;
  if (sampleUv.x < 0.0 || sampleUv.x > 1.0 || sampleUv.y < 0.0 || sampleUv.y > 1.0) {
    fragColor = vec4(0.0);
    return;
  }

  vec2 texUv = vec2(sampleUv.x, 1.0 - sampleUv.y);
  vec4 mapSample = texture(uLogo, texUv);
  float logoAlpha = smoothstep(0.05, 0.78, mapSample.a);

  float aura = textureLod(uLogo, texUv, 3.6).a * 0.42;
  vec2 shadowUv = vec2(sampleUv.x - 0.012, 1.0 - (sampleUv.y + 0.028));
  float shadowA = (shadowUv.x >= 0.0 && shadowUv.x <= 1.0 && shadowUv.y >= 0.0 && shadowUv.y <= 1.0)
    ? textureLod(uLogo, shadowUv, 2.0).a * 0.48
    : 0.0;

  if (logoAlpha < 0.004 && aura < 0.004 && shadowA < 0.004) {
    fragColor = vec4(0.0);
    return;
  }

  vec3 auraCol = vec3(0.48, 0.0, 1.0);
  float bgA = max(shadowA, aura);
  vec3 bgCol = mix(vec3(0.01, 0.006, 0.025), auraCol * 0.85, clamp(aura / max(bgA, 0.001), 0.0, 1.0));
  vec4 dst = vec4(bgCol * bgA, bgA);

  if (logoAlpha > 0.004) {
    vec2 nXY = mapSample.rg * 2.0 - 1.0;
    vec2 rel = (vUv - 0.5) * 2.0;
    vec3 N = normalize(vec3(
      nXY.x + rippleNormalOffset.x + uMouse.x * 0.14,
      -nXY.y + rippleNormalOffset.y + uMouse.y * 0.14,
      0.72 + mapSample.b * 0.35
    ));
    vec3 V = normalize(vec3(uMouse.x * 0.18 - rel.x * 0.16, uMouse.y * 0.15 - rel.y * 0.12, 1.0));

    vec3 logoCol = shadeLiquidChrome(N, V, uTime);
    float edgeMask = smoothstep(0.04, 0.45, mapSample.a) * (1.0 - smoothstep(0.45, 0.95, mapSample.a));
    logoCol += vec3(0.92, 0.96, 1.0) * edgeMask * 0.22;
    logoCol = logoCol / (logoCol + vec3(0.55)) * 1.48;

    vec4 src = vec4(logoCol * logoAlpha, logoAlpha);
    fragColor = src + dst * (1.0 - logoAlpha);
  } else {
    fragColor = dst;
  }
}
`

function initProgram(gl: WebGL2RenderingContext, fragSrc: string) {
  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)
    if (!sh) return null
    gl.shaderSource(sh, src)
    gl.compileShader(sh)
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.error('Shader error:', gl.getShaderInfoLog(sh))
      gl.deleteShader(sh)
      return null
    }
    return sh
  }
  const vs = compile(gl.VERTEX_SHADER, VERT_SHADER)
  const fs = compile(gl.FRAGMENT_SHADER, fragSrc)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  if (!prog) return null
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('Program link error:', gl.getProgramInfoLog(prog))
    return null
  }
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  )
  const locPos = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(locPos)
  gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0)
  return { prog, vs, fs, buf }
}

export function HeroChromeCanvas() {
  const orbCanvasRef = useRef<HTMLCanvasElement>(null)
  const logoCanvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLElement>(null)
  const [webglOk, setWebglOk] = useState(true)

  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, vel: 0 })
  const ripplesRef = useRef<[number, number, number, number][]>([
    [0.5, 0.5, -10, 0],
    [0.5, 0.5, -10, 0],
    [0.5, 0.5, -10, 0],
    [0.5, 0.5, -10, 0],
  ])
  const rippleIdxRef = useRef(0)
  const elapsedRef = useRef(0)

  useEffect(() => {
    const orbCanvas = orbCanvasRef.current
    const logoCanvas = logoCanvasRef.current
    const container = containerRef.current
    if (!orbCanvas || !logoCanvas || !container) return

    const glOrb = orbCanvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'default',
    })
    const glLogo = logoCanvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      powerPreference: 'default',
    })
    if (!glOrb || !glLogo) {
      setWebglOk(false)
      return
    }

    const orbProgObj = initProgram(glOrb, METABALL_FRAG_SHADER)
    const logoProgObj = initProgram(glLogo, LOGO_FRAG_SHADER)
    if (!orbProgObj || !logoProgObj) {
      setWebglOk(false)
      return
    }

    const orbU = {
      res: glOrb.getUniformLocation(orbProgObj.prog, 'uRes'),
      time: glOrb.getUniformLocation(orbProgObj.prog, 'uTime'),
      mouse: glOrb.getUniformLocation(orbProgObj.prog, 'uMouse'),
      vel: glOrb.getUniformLocation(orbProgObj.prog, 'uMouseVel'),
    }

    const logoU = {
      time: glLogo.getUniformLocation(logoProgObj.prog, 'uTime'),
      mouse: glLogo.getUniformLocation(logoProgObj.prog, 'uMouse'),
      logo: glLogo.getUniformLocation(logoProgObj.prog, 'uLogo'),
      ready: glLogo.getUniformLocation(logoProgObj.prog, 'uLogoReady'),
      ripples: glLogo.getUniformLocation(logoProgObj.prog, 'uRipples'),
    }

    const tex = glLogo.createTexture()
    let logoReady = 0
    const img = new Image()
    img.src = assetUrl('oho-owl-bubble-map.png')
    img.onload = () => {
      glLogo.activeTexture(glLogo.TEXTURE0)
      glLogo.bindTexture(glLogo.TEXTURE_2D, tex)
      glLogo.pixelStorei(glLogo.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      glLogo.pixelStorei(glLogo.UNPACK_FLIP_Y_WEBGL, false)
      glLogo.texParameteri(glLogo.TEXTURE_2D, glLogo.TEXTURE_WRAP_S, glLogo.CLAMP_TO_EDGE)
      glLogo.texParameteri(glLogo.TEXTURE_2D, glLogo.TEXTURE_WRAP_T, glLogo.CLAMP_TO_EDGE)
      glLogo.texParameteri(glLogo.TEXTURE_2D, glLogo.TEXTURE_MIN_FILTER, glLogo.LINEAR_MIPMAP_LINEAR)
      glLogo.texParameteri(glLogo.TEXTURE_2D, glLogo.TEXTURE_MAG_FILTER, glLogo.LINEAR)
      glLogo.texImage2D(glLogo.TEXTURE_2D, 0, glLogo.RGBA, glLogo.RGBA, glLogo.UNSIGNED_BYTE, img)
      glLogo.generateMipmap(glLogo.TEXTURE_2D)
      logoReady = 1
      drawFrame(0)
    }

    const resize = () => {
      const cw = container.clientWidth || 1440
      const ch = container.clientHeight || 900
      const orbDpr = Math.min(window.devicePixelRatio || 1, 1.0)
      const scale = Math.min(orbDpr, 1440 / cw)
      orbCanvas.width = Math.max(320, Math.floor(cw * scale))
      orbCanvas.height = Math.max(320, Math.floor(ch * scale))

      const dpr = Math.min(window.devicePixelRatio || 1, 1.2)
      const lw = logoCanvas.clientWidth || 440
      const lh = logoCanvas.clientHeight || 358
      logoCanvas.width = Math.min(560, Math.max(1, Math.floor(lw * dpr)))
      logoCanvas.height = Math.min(455, Math.max(1, Math.floor(lh * dpr)))
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rippleBuf = new Float32Array(16)
    let rafId = 0
    let isVisible = true
    let lastNow = performance.now()

    const drawFrame = (dtSec: number) => {
      if (!reducedMotion) {
        elapsedRef.current += Math.min(dtSec, 0.05)
      } else {
        elapsedRef.current = 0.5
      }

      const m = mouseRef.current
      const prevX = m.x
      const prevY = m.y
      m.x += (m.tx - m.x) * 0.09
      m.y += (m.ty - m.y) * 0.09
      const speed = Math.hypot(m.x - prevX, m.y - prevY) * 24.0
      m.vel += (speed - m.vel) * 0.14

      glOrb.viewport(0, 0, orbCanvas.width, orbCanvas.height)
      glOrb.clearColor(0, 0, 0, 0)
      glOrb.clear(glOrb.COLOR_BUFFER_BIT)
      glOrb.useProgram(orbProgObj.prog)
      glOrb.uniform2f(orbU.res, orbCanvas.width, orbCanvas.height)
      glOrb.uniform1f(orbU.time, elapsedRef.current)
      glOrb.uniform2f(orbU.mouse, m.x, m.y)
      glOrb.uniform1f(orbU.vel, m.vel)
      glOrb.drawArrays(glOrb.TRIANGLES, 0, 6)

      glLogo.viewport(0, 0, logoCanvas.width, logoCanvas.height)
      glLogo.clearColor(0, 0, 0, 0)
      glLogo.clear(glLogo.COLOR_BUFFER_BIT)
      glLogo.useProgram(logoProgObj.prog)
      glLogo.activeTexture(glLogo.TEXTURE0)
      glLogo.bindTexture(glLogo.TEXTURE_2D, tex)
      glLogo.uniform1i(logoU.logo, 0)
      glLogo.uniform1f(logoU.ready, logoReady)
      glLogo.uniform1f(logoU.time, elapsedRef.current)
      glLogo.uniform2f(logoU.mouse, m.x, m.y)
      const rArr = ripplesRef.current
      for (let i = 0; i < 4; i++) {
        const base = i * 4
        const r = rArr[i]
        rippleBuf[base] = r[0]
        rippleBuf[base + 1] = r[1]
        rippleBuf[base + 2] = r[2]
        rippleBuf[base + 3] = r[3]
      }
      glLogo.uniform4fv(logoU.ripples, rippleBuf)
      glLogo.drawArrays(glLogo.TRIANGLES, 0, 6)
    }

    const render = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0
        return
      }
      const dt = (now - lastNow) / 1000
      lastNow = now
      drawFrame(dt)
      rafId = requestAnimationFrame(render)
    }

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastNow = performance.now()
        rafId = requestAnimationFrame(render)
      }
    }

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting)
        if (isVisible) startLoop()
        else stopLoop()
      },
      { threshold: 0.01 },
    )
    io.observe(container)

    const onVisChange = () => {
      if (document.hidden) stopLoop()
      else startLoop()
    }
    document.addEventListener('visibilitychange', onVisChange)

    startLoop()

    return () => {
      stopLoop()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisChange)
      ro.disconnect()
      glOrb.deleteProgram(orbProgObj.prog)
      glOrb.deleteShader(orbProgObj.vs)
      glOrb.deleteShader(orbProgObj.fs)
      glOrb.deleteBuffer(orbProgObj.buf)
      glLogo.deleteProgram(logoProgObj.prog)
      glLogo.deleteShader(logoProgObj.vs)
      glLogo.deleteShader(logoProgObj.fs)
      glLogo.deleteBuffer(logoProgObj.buf)
      if (tex) glLogo.deleteTexture(tex)
    }
  }, [])

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
    mouseRef.current.tx = nx
    mouseRef.current.ty = ny
  }

  const triggerPoke = (clientX?: number, clientY?: number) => {
    const canvas = logoCanvasRef.current
    let localX = 0.5
    let localY = 0.5
    if (canvas && clientX !== undefined && clientY !== undefined) {
      const rect = canvas.getBoundingClientRect()
      localX = Math.max(0.08, Math.min(0.92, (clientX - rect.left) / rect.width))
      localY = Math.max(0.15, Math.min(0.85, 1.0 - (clientY - rect.top) / rect.height))
    } else {
      localX = 0.25 + Math.random() * 0.5
      localY = 0.35 + Math.random() * 0.3
    }
    const idx = rippleIdxRef.current % 4
    ripplesRef.current[idx] = [localX, localY, elapsedRef.current, 1.0]
    rippleIdxRef.current += 1
  }

  return (
    <section
      id="top"
      ref={containerRef}
      onPointerMove={handlePointerMove}
      className="relative z-10 min-h-[100svh] w-full overflow-x-clip flex flex-col justify-between pt-3 pb-4 sm:pb-6 select-none"
    >
      <ChromeDock />

      {/* Interacting Liquid-Chrome Metaballs Layer */}
      {webglOk && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <canvas
            ref={orbCanvasRef}
            className="h-full w-full block"
          />
        </div>
      )}

      {/* Center Stage: Interactive 3D Liquid-Chrome OHO Owl Sculpture */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-6 my-2 sm:my-4">
        {webglOk ? (
          <canvas
            ref={logoCanvasRef}
            onClick={(e) => triggerPoke(e.clientX, e.clientY)}
            data-cursor="CHROME"
            className="w-full max-w-[320px] sm:max-w-[440px] aspect-[640/520] block cursor-pointer"
          />
        ) : (
          <img
            src={assetUrl('oho-owl.png')}
            alt="OHO Chrome Owl Logo"
            className="w-[min(70vw,360px)] h-auto"
          />
        )}
        <p className="-mt-3 sm:-mt-5 text-[11px] sm:text-sm font-medium tracking-[0.26em] text-white/90 uppercase text-center [text-shadow:0_2px_10px_rgba(0,0,0,0.95),0_0_24px_rgba(7,7,11,0.95)] pointer-events-none">
          creative marketing agency
        </p>
      </div>

      {/* Bottom Hero Statement */}
      <div className="relative z-20 mx-auto w-full max-w-5xl px-4 sm:px-6 pb-2 sm:pb-4 text-center pointer-events-none">
        <h1 className="font-display text-[1.9rem] sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.12] text-white">
          <span className="block">Do you have a brand?</span>
          <span className="block chrome-text">Coz We got ideas..</span>
        </h1>
      </div>
    </section>
  )
}

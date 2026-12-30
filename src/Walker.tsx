import { useEffect, useRef } from 'react'

// Hero animation based on the thesis: a pedestrian drawn as 17 COCO keypoints walks
// toward the cursor while a fan of possible future paths is drawn ahead of it.
export type P = [number, number]
export const BONES = [[5, 7], [7, 9], [6, 8], [8, 10], [5, 6], [5, 11], [6, 12], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16]]
const INK = '239,236,228', SIGN = '255,198,51'

/** Keypoints in body units: x sideways, y up from the ground, total height about 1. */
export function pose(phase: number, stride: number, face: number): P[] {
  const wide = 0.2 + 0.8 * Math.sqrt(Math.max(0, 1 - face * face))
  const leg = (s: number, ph: number): P[] => {
    const thigh = 0.46 * stride * Math.sin(ph)
    const shin = thigh - 0.05 - 0.85 * stride * Math.max(0, Math.cos(ph))
    const hip: P = [s * 0.055 * wide, 0]
    const knee: P = [hip[0] + Math.sin(thigh) * 0.25 * face, -Math.cos(thigh) * 0.25]
    return [hip, knee, [knee[0] + Math.sin(shin) * 0.24 * face, knee[1] - Math.cos(shin) * 0.24]]
  }
  const arm = (s: number, ph: number): P[] => {
    const upper = 0.5 * stride * Math.sin(ph), fore = upper + 0.2 + 0.35 * stride
    const sh: P = [s * 0.1 * wide + 0.02 * face, 0.31]
    const el: P = [sh[0] + Math.sin(upper) * 0.16 * face + s * 0.012, sh[1] - Math.cos(upper) * 0.16]
    return [sh, el, [el[0] + Math.sin(fore) * 0.14 * face, el[1] - Math.cos(fore) * 0.14]]
  }
  const L = leg(1, phase), R = leg(-1, phase + Math.PI), A = arm(1, phase + Math.PI), B = arm(-1, phase)
  const hx = 0.04 * face
  const head: P[] = [[hx + 0.045 * face, 0.44], [hx + 0.028 * face + 0.018 * wide, 0.465], [hx + 0.028 * face - 0.018 * wide, 0.465], [hx - 0.02 * face + 0.036 * wide, 0.45], [hx - 0.02 * face - 0.036 * wide, 0.45]]
  const pts = [...head, A[0], B[0], A[1], B[1], A[2], B[2], L[0], R[0], L[1], R[1], L[2], R[2]]
  const lift = -Math.min(L[2][1], R[2][1])
  return pts.map(([x, y]) => [x, y + lift])
}

export function Walker() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!, host = cv.parentElement!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let W = 0, H = 0, raf = 0, last = 0, visible = true
    let x = 0, y = 0, vx = 0, vy = 0, face = 1, phase = 0.9, stride = 1, aim = 0, clock = 0
    let pointer: P | null = null, pointerAt = -1e9
    const trail: P[] = []

    const zone = () => {
      const small = W < 820
      return { x0: W * (small ? 0.16 : 0.52), x1: W * (small ? 0.84 : 0.93), y0: H * (small ? 0.88 : 0.76), y1: H * 0.95, tall: small ? 230 : Math.min(H * 0.56, 480) }
    }
    const resize = () => {
      const r = host.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2)
      const fresh = !W
      W = r.width; H = r.height
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0)
      const z = zone()
      if (fresh || reduce.matches) { x = z.x0 + (z.x1 - z.x0) * 0.3; y = (z.y0 + z.y1) / 2 }
      trail.length = 0
      if (reduce.matches) still(); else draw()
    }
    const still = () => {
      const z = zone(); stride = 1; face = 0.95; aim = -0.12; phase = 0.9; trail.length = 0
      for (let i = 14; i > 0; i--) trail.push([x - i * 12, y + Math.sin(i / 4) * 3])
      x = Math.min(Math.max(x, z.x0), z.x1); draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const z = zone(), horizon = z.y0 - (H - z.y0) * 0.35
      // Zebra crossing, converging to a vanishing point above the horizon
      const cx = (z.x0 + z.x1) / 2, span = (z.x1 - z.x0) * 1.25, n = 9
      const g = ctx.createLinearGradient(0, horizon, 0, H)
      g.addColorStop(0, `rgba(${INK},0)`); g.addColorStop(1, `rgba(${INK},.13)`); ctx.fillStyle = g
      for (let i = 0; i < n; i++) {
        const a = cx - span / 2 + (i * span) / n, b = a + (span / n) * 0.52, k = 0.6
        ctx.beginPath(); ctx.moveTo(a, H); ctx.lineTo(b, H); ctx.lineTo(cx + (b - cx) * k, horizon); ctx.lineTo(cx + (a - cx) * k, horizon); ctx.fill()
      }
      // Where the person has been
      trail.forEach(([tx, ty], i) => { ctx.fillStyle = `rgba(${INK},${(0.55 * i) / trail.length})`; ctx.beginPath(); ctx.arc(tx, ty, 2, 0, 7); ctx.fill() })
      // Where the person may go
      const reach = Math.min(W * 0.2, 260) * (0.35 + 0.65 * stride)
      for (let k = -4; k <= 4; k++) {
        const w = 1 - Math.abs(k) / 5
        for (let s = 1; s <= 16; s++) {
          const t = s / 16, ang = aim + k * 0.24 * t
          const px = x + Math.cos(ang) * reach * t, py = y + Math.sin(ang) * reach * t * 0.8
          const pulse = 0.55 + 0.45 * Math.cos(t * 9 - clock * 4)
          ctx.fillStyle = `rgba(${SIGN},${(0.35 + 0.65 * w) * (1.1 - t * 0.8) * pulse})`
          ctx.beginPath(); ctx.arc(px, py, 1.5 + 1.7 * w, 0, 7); ctx.fill()
        }
      }
      // The person
      const size = z.tall * (0.88 + (0.12 * (y - z.y0)) / (z.y1 - z.y0))
      const pts = pose(phase, stride, face).map(([a, b]): P => [x + a * size, y - b * size])
      ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, size * 0.009); ctx.strokeStyle = `rgba(${INK},.9)`
      for (const [a, b] of BONES) { ctx.beginPath(); ctx.moveTo(...pts[a]); ctx.lineTo(...pts[b]); ctx.stroke() }
      const neck: P = [(pts[5][0] + pts[6][0]) / 2, (pts[5][1] + pts[6][1]) / 2]
      const hx = (pts[3][0] + pts[4][0]) / 2 + size * 0.02 * face, hy = pts[3][1] - size * 0.012, hr = size * 0.062
      ctx.beginPath(); ctx.moveTo(...neck); ctx.lineTo(hx - size * 0.008 * face, hy + hr); ctx.stroke()
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.stroke()
      ctx.fillStyle = `rgb(${SIGN})`
      pts.forEach((p, i) => { ctx.beginPath(); ctx.arc(p[0], p[1], size * (i < 5 ? 0.007 : 0.013), 0, 7); ctx.fill() })
      // Detection box, corners only
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), pad = size * 0.06
      const l = Math.min(...xs) - pad, r = Math.max(...xs) + pad, t = Math.min(...ys, hy - hr) - pad, b = Math.max(...ys) + pad * 0.5, c = size * 0.07
      ctx.strokeStyle = `rgb(${SIGN})`; ctx.lineWidth = 2; ctx.beginPath()
      for (const [px, py, sx, sy] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) { ctx.moveTo(px + c * sx, py); ctx.lineTo(px, py); ctx.lineTo(px, py + c * sy) }
      ctx.stroke()
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min((now - last) / 1000, 0.05); last = now; clock += dt
      const z = zone(), cl = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b)
      let tx: number, ty: number
      if (pointer && now - pointerAt < 4000) { tx = cl(pointer[0], z.x0, z.x1); ty = cl(pointer[1], z.y0, z.y1) }
      else { tx = (z.x0 + z.x1) / 2 + Math.sin(clock * 0.32) * (z.x1 - z.x0) * 0.48; ty = (z.y0 + z.y1) / 2 + Math.sin(clock * 0.51) * (z.y1 - z.y0) * 0.4 }
      const dx = tx - x, dy = ty - y, dist = Math.hypot(dx, dy), top = z.tall * 0.42
      const want = dist < 6 ? 0 : Math.min(top, dist * 1.6), ease = 1 - Math.exp(-dt * 4)
      vx += ((dist ? dx / dist : 0) * want - vx) * ease; vy += ((dist ? dy / dist : 0) * want * 0.5 - vy) * ease
      x += vx * dt; y += vy * dt
      const speed = Math.hypot(vx, vy)
      stride += (Math.min(1, speed / (top * 0.75)) - stride) * ease
      phase += (speed / z.tall) * 7.2 * dt
      if (Math.abs(vx) > 4) face += (Math.sign(vx) * 0.97 - face) * (1 - Math.exp(-dt * 5))
      if (speed > 4) { const h = Math.atan2(vy, vx); aim += Math.atan2(Math.sin(h - aim), Math.cos(h - aim)) * ease }
      const end = trail[trail.length - 1]
      if (!end || Math.hypot(end[0] - x, end[1] - y) > 11) { trail.push([x, y]); if (trail.length > 22) trail.shift() }
      draw()
    }
    const sync = () => {
      cancelAnimationFrame(raf)
      if (reduce.matches) return still()
      if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick) }
    }
    const move = (e: PointerEvent) => { const r = host.getBoundingClientRect(); pointer = [e.clientX - r.left, e.clientY - r.top]; pointerAt = performance.now() }

    const ro = new ResizeObserver(resize); ro.observe(host); resize()
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() }); io.observe(host)
    host.addEventListener('pointermove', move); host.addEventListener('pointerdown', move)
    document.addEventListener('visibilitychange', sync); reduce.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerdown', move)
      document.removeEventListener('visibilitychange', sync); reduce.removeEventListener('change', sync)
    }
  }, [])
  return <canvas ref={ref} className="walker" aria-hidden="true" />
}

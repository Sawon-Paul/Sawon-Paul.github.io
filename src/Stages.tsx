import { useEffect, useRef } from 'react'
import { BONES, pose, type P } from './Walker'

// The thesis pipeline as a drawing: each stage adds a layer to the same walking figure.
// The numbers are measured from the figure itself, not from the thesis results.
const INK = '22,25,29'
const angle = (a: P, b: P, c: P) => {
  const t = Math.abs(Math.atan2(a[1] - b[1], a[0] - b[0]) - Math.atan2(c[1] - b[1], c[0] - b[0])) * 180 / Math.PI
  return Math.round(t > 180 ? 360 - t : t)
}

export function Stages({ stage }: { stage: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const now = useRef(stage)
  const redraw = useRef(() => {})
  useEffect(() => { now.current = stage; redraw.current() }, [stage])
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const on = [1, 0, 0, 0]
    let W = 0, H = 0, raf = 0, last = 0, clock = 0.9 / 5, visible = false

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      const size = Math.min(H * 0.75, W * 0.75), x = W * 0.4, ground = H * 0.93
      const pts = pose(clock * 5, 1, 0.97).map(([a, b]): P => [x + a * size, ground - b * size])
      const ink = (a: number) => `rgba(${INK},${a})`
      const dot = (px: number, py: number, r: number) => { ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill() }
      ctx.lineCap = 'round'
      // The ground slides by, so the figure walks without leaving the frame
      ctx.strokeStyle = ink(0.35); ctx.lineWidth = 2
      const gap = 46, slide = (clock * size * 0.7) % gap
      for (let gx = -slide; gx < W; gx += gap) { ctx.beginPath(); ctx.moveTo(gx, ground + 6); ctx.lineTo(gx + 22, ground + 6); ctx.stroke() }
      // Track: the path already walked
      ctx.fillStyle = ink(0.7 * on[1])
      for (let i = 1; i < 12; i++) dot(x - i * size * 0.055, ground - 3 + Math.sin(i / 2 + clock) * 2, 2.6)
      // Predict: a spread of possible paths
      const reach = Math.min(W - x - 14, size * 0.85)
      for (let k = -3; k <= 3; k++) for (let s = 2; s <= 13; s++) {
        const t = s / 13, w = 1 - Math.abs(k) / 4.5
        ctx.fillStyle = ink(on[3] * w * (1.05 - t * 0.6) * (0.65 + 0.35 * Math.cos(t * 9 - clock * 4)))
        dot(x + reach * t, ground - size * 0.12 - t * size * 0.1 + k * t * t * size * 0.085, 1.8 + 1.8 * w)
      }
      // The person, with 17 keypoints
      ctx.lineWidth = Math.max(3, size * 0.013); ctx.strokeStyle = ink(1)
      for (const [a, b] of BONES) { ctx.beginPath(); ctx.moveTo(...pts[a]); ctx.lineTo(...pts[b]); ctx.stroke() }
      const hx = (pts[3][0] + pts[4][0]) / 2 + size * 0.02, hy = pts[3][1] - size * 0.012, hr = size * 0.062
      ctx.beginPath(); ctx.moveTo((pts[5][0] + pts[6][0]) / 2, (pts[5][1] + pts[6][1]) / 2); ctx.lineTo(hx, hy + hr); ctx.stroke()
      ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); ctx.stroke()
      pts.forEach((p, i) => {
        if (i < 5) { ctx.fillStyle = ink(1); return dot(p[0], p[1], size * 0.008) }
        ctx.fillStyle = 'rgb(255,198,51)'; dot(p[0], p[1], size * 0.018)
        ctx.lineWidth = 2; ctx.stroke()
      })
      // Detect: the box
      const l = x - size * 0.27, r = x + size * 0.27, t = hy - hr - size * 0.07, b = ground + size * 0.03, c = size * 0.08
      ctx.strokeStyle = ink(1); ctx.lineWidth = 3; ctx.beginPath()
      for (const [px, py, sx, sy] of [[l, t, 1, 1], [r, t, -1, 1], [l, b, 1, -1], [r, b, -1, -1]]) { ctx.moveTo(px + c * sx, py); ctx.lineTo(px, py); ctx.lineTo(px, py + c * sy) }
      ctx.stroke()
      const label = (text: string, px: number, py: number, a: number) => {
        ctx.font = "650 15px 'Archivo Variable', sans-serif"; const w = ctx.measureText(text).width
        ctx.fillStyle = ink(a); ctx.fillRect(px, py, w + 16, 26)
        ctx.fillStyle = `rgba(255,198,51,${a})`; ctx.fillText(text, px + 8, py + 18)
      }
      label('Person', l, t - 32, 1 - on[1]); label('Person 1', l, t - 32, on[1])
      // Describe: measurements read off the pose
      const lean = Math.round(Math.abs(pts[15][0] - pts[16][0]) / size * 100)
      const read: [string, number][] = [[`Elbow ${angle(pts[5], pts[7], pts[9])}°`, 0.3], [`Knee ${angle(pts[11], pts[13], pts[15])}°`, 0.44], [`Step ${lean}%`, 0.58]]
      read.forEach(([text, at]) => label(text, r + 14, t + (b - t) * at - 30, on[2]))
    }
    const settle = (dt: number) => on.forEach((v, i) => { on[i] = v + ((now.current >= i ? 1 : 0) - v) * (1 - Math.exp(-dt * 7)) })
    const tick = (time: number) => { raf = requestAnimationFrame(tick); const dt = Math.min((time - last) / 1000, 0.05); last = time; clock += dt; settle(dt); draw() }
    const sync = () => {
      cancelAnimationFrame(raf)
      if (reduce.matches) { settle(9); draw() } else if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick) }
    }
    redraw.current = () => { if (reduce.matches) { settle(9); draw() } }
    const ro = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw()
    }); ro.observe(cv)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync() }); io.observe(cv)
    document.addEventListener('visibilitychange', sync); reduce.addEventListener('change', sync)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', sync); reduce.removeEventListener('change', sync) }
  }, [])
  return <canvas ref={ref} className="stages" aria-hidden="true" />
}

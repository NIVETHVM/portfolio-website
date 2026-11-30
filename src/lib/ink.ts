// Ink-spread theme switch.
//
// The browser snapshots the page (View Transitions), the theme flips underneath, and the
// new theme is revealed through an ink blot that bursts from the toggle button. The blot
// is drawn each frame on a small canvas from noise (streaky at the edges, solid in the
// middle) and used as a mask over the new page. Without View Transitions, or with
// reduced motion, the theme simply switches.

type VT = { ready: Promise<void>; finished: Promise<void> };
type DocVT = Document & { startViewTransition?: (cb: () => void) => VT };

/** Length of the spread, in ms. */
export const INK_MS = 2000;
/** Mask resolution: one mask pixel per this many screen pixels (coarser on huge screens). */
const stepFor = (vw: number, vh: number) => ((vw * vh) / 4 > 420000 ? 3 : 2);
const EMPTY = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

// ---------- noise ----------
const hash = (x: number, y: number, z: number) => {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const fade = (t: number) => t * t * (3 - 2 * t);
function noise3(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = fade(x - xi), yf = fade(y - yi), zf = fade(z - zi);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), xf), l(c(0, 1, 0), c(1, 1, 0), xf), yf),
    l(l(c(0, 0, 1), c(1, 0, 1), xf), l(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf
  );
}
function fbm3(x: number, y: number, z: number, oct: number) {
  let sum = 0, amp = 0.5, norm = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * noise3(x, y, z);
    norm += amp;
    x *= 2.03;
    y *= 2.03;
    z *= 2.03;
    amp *= 0.5;
  }
  return sum / norm;
}

// Streak noise in polar form (angle x distance), built once: fine around the circle,
// long along the radius, so the edge breaks into tendrils pointing outward.
const A = 720;
const R = 128;
let streaks: Float32Array | null = null;
function streakTable() {
  if (streaks) return streaks;
  const t = new Float32Array(A * R);
  for (let a = 0; a < A; a++) {
    const ang = (a / A) * Math.PI * 2;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let r = 0; r < R; r++) {
      const d = r / (R - 1);
      t[a * R + r] = fbm3(ca * 11 + 11, sa * 11 + 3, d * 2.2, 5);
    }
  }
  streaks = t;
  return t;
}

type Blot = { w: number; h: number; field: Float32Array; end: number; ctx: CanvasRenderingContext2D; img: ImageData; canvas: HTMLCanvasElement };

function makeBlot(cx: number, cy: number): Blot | null {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const STEP = stepFor(vw, vh);
  const w = Math.max(2, Math.ceil(vw / STEP));
  const h = Math.max(2, Math.ceil(vh / STEP));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const tab = streakTable();
  const ox = cx / STEP, oy = cy / STEP;
  const maxD = Math.max(Math.hypot(ox, oy), Math.hypot(w - ox, oy), Math.hypot(ox, h - oy), Math.hypot(w - ox, h - oy)) || 1;
  const seed = Math.random() * 100;
  const rot = Math.floor(Math.random() * A);
  const field = new Float32Array(w * h);
  let end = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - ox, dy = y - oy;
      const d = Math.hypot(dx, dy) / maxD;
      // read the streak table smoothly (blend the four nearest entries)
      const af = ((Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1) * A + rot;
      const a0 = Math.floor(af), at = af - a0;
      const ia = a0 % A, ib = (a0 + 1) % A;
      const rf = Math.min(R - 1.001, d * (R - 1));
      const r0 = Math.floor(rf), rt = rf - r0;
      const s =
        (tab[ia * R + r0] * (1 - rt) + tab[ia * R + r0 + 1] * rt) * (1 - at) +
        (tab[ib * R + r0] * (1 - rt) + tab[ib * R + r0 + 1] * rt) * at;
      // big soft blotches, so the front is lumpy as well as streaky
      const k = STEP / 4;
      const b = noise3(x * 0.035 * k + seed, y * 0.035 * k, seed) * 0.6 + noise3(x * 0.09 * k, y * 0.09 * k + seed, 7) * 0.4;
      const edge = Math.min(1, d * 2.5);
      const f = d - edge * ((s - 0.5) * 0.8 + (b - 0.5) * 0.22);
      field[y * w + x] = f;
      if (f > end) end = f;
    }
  }
  return { w, h, field, end: end + 0.02, ctx, img: ctx.createImageData(w, h), canvas };
}

function paint(b: Blot, radius: number) {
  const px = b.img.data;
  const soft = 0.006;
  for (let i = 0, n = b.field.length; i < n; i++) {
    const a = (radius - b.field[i]) / soft;
    px[i * 4 + 3] = a <= 0 ? 0 : a >= 1 ? 255 : (a * 255) | 0;
  }
  b.ctx.putImageData(b.img, 0, 0);
  return b.canvas.toDataURL("image/png");
}

/** Warm the noise table up when the browser is idle, so the first click starts at once. */
export function prepareInk() {
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
  if (idle) idle(() => streakTable());
  else window.setTimeout(() => streakTable(), 1500);
}

/**
 * Switch the theme with an ink spread from (x, y) in viewport pixels.
 * `apply` must change the theme synchronously.
 */
export function inkSwitch(x: number, y: number, apply: () => void) {
  const doc = document as DocVT;
  const root = document.documentElement;
  if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    return;
  }
  const blot = makeBlot(x, y);
  if (!blot) {
    apply();
    return;
  }
  root.style.setProperty("--ink-ms", `${INK_MS}ms`);
  root.style.setProperty("--ink-mask", `url("${EMPTY}")`);
  root.classList.add("ink-vt");
  const vt = doc.startViewTransition(() => {
    // Colours switch at once inside the snapshot, not with their usual fades.
    root.classList.add("no-fade");
    apply();
  });
  const done = () => {
    root.classList.remove("ink-vt", "no-fade");
    root.style.removeProperty("--ink-mask");
    root.style.removeProperty("--ink-ms");
  };
  vt.ready
    .then(() => {
      const t0 = performance.now();
      const frame = (now: number) => {
        const t = Math.min(1, (now - t0) / INK_MS);
        const e = 1 - (1 - t) * (1 - t); // bursts out, then slows as it reaches the corners
        const radius = -0.05 + (blot.end + 0.05) * e;
        root.style.setProperty("--ink-mask", t >= 1 ? "none" : `url("${paint(blot, radius)}")`);
        if (t < 1) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    })
    .catch(done);
  vt.finished.then(done, done);
}

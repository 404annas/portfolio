export const COUNT = 900;

/** One arrangement of all blocks: xyz + size per block, and a palette index. */
export type Formation = {
  data: Float32Array; // x, y, z, size
  tint: Uint8Array;
  /** Resting pose of the whole group. */
  pose: { rx: number; ry: number; scale: number; x: number; y: number };
  animate?: (data: Float32Array, time: number, view: View) => void;
};

/** What the moving shapes need to know about the page. */
export type View = { aspect: number; travel: number };

type Cell = [x: number, y: number, z: number, size: number, tint: number];

/** Small seeded generator so every visit builds the same shapes. */
export function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const AMBER = 3;
const rand = seeded(7);
const teal = () => Math.floor(rand() * 3);

function build(cells: Cell[], pose: Partial<Formation["pose"]>, animate?: Formation["animate"]): Formation {
  const data = new Float32Array(COUNT * 4);
  const tint = new Uint8Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    // Spare blocks shrink to nothing inside an existing one.
    const spare = i >= cells.length;
    const c = cells[spare ? i % cells.length : i];
    data.set([c[0], c[1], c[2], spare ? 0 : c[3]], i * 4);
    tint[i] = c[4];
  }
  return { data, tint, animate, pose: { rx: 0.2, ry: -0.5, scale: 1, x: 3.3, y: 0, ...pose } };
}

function cube() {
  const cells: Cell[] = [];
  for (let y = 0; y < 9; y++)
    for (let z = 0; z < 10; z++)
      for (let x = 0; x < 10; x++)
        cells.push([(x - 4.5) * 0.3, (y - 4) * 0.3, (z - 4.5) * 0.3, 0.28, rand() < 0.07 ? AMBER : teal()]);
  return build(cells, { rx: 0.55, ry: 0.78, x: 0, y: 0.35, scale: 0.95 });
}

function letterA() {
  const cells: Cell[] = [];
  for (let y = 0; y < 16; y++)
    for (let x = -8; x <= 8; x++) {
      const leg = (15 - y) * 0.43;
      const ax = Math.abs(x);
      const onLeg = Math.abs(ax - leg) <= 1.25;
      const onBar = (y === 4 || y === 5) && ax < leg;
      if (!onLeg && !onBar) continue;
      for (let z = 0; z < 7; z++)
        cells.push([x * 0.3, (y - 7.5) * 0.3, (z - 3) * 0.3, 0.28, onBar && !onLeg ? AMBER : teal()]);
    }
  return build(cells, { rx: 0.14, ry: -0.55, scale: 1.1, x: 4.1, y: 0.95 });
}

function network() {
  const g = (1 + Math.sqrt(5)) / 2;
  const v: number[][] = [];
  for (const a of [-1, 1]) for (const b of [-g, g]) v.push([0, a, b], [a, b, 0], [b, 0, a]);
  const cells: Cell[] = [];
  const s = 1.35;
  const cluster = (c: number[], n: number, gap: number, tint: () => number) => {
    const h = (n - 1) / 2;
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++)
      cells.push([c[0] * s + (x - h) * gap, c[1] * s + (y - h) * gap, c[2] * s + (z - h) * gap, gap * 0.92, tint()]);
  };
  cluster([0, 0, 0], 5, 0.22, () => AMBER);
  v.forEach((p) => cluster(p, 3, 0.19, teal));
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    const d = Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]);
    if (d > 2.1) continue;
    for (let k = 1; k <= 14; k++) {
      const t = 0.1 + (k / 15) * 0.8;
      cells.push([...[0, 1, 2].map((a) => (v[i][a] * (1 - t) + v[j][a] * t) * s) as [number, number, number], 0.075, 2]);
    }
  }
  return build(cells, { rx: 0.25, ry: 0.4 });
}

function layers() {
  const cells: Cell[] = [];
  for (let l = 0; l < 3; l++)
    for (let x = 0; x < 17; x++)
      for (let z = 0; z < 17; z++) {
        // The top layer is an interface: header, sidebar and one amber card.
        const ui = l === 2 && ((z > 1 && z < 4 && x > 1 && x < 15) || (x > 1 && x < 5 && z > 5 && z < 15) || (x > 6 && x < 15 && z > 5 && z < 11));
        const card = l === 2 && x > 6 && x < 15 && z > 5 && z < 11;
        cells.push([(x - 8) * 0.25, (l - 1) * 1.45 + (ui ? 0.16 : 0), (z - 8) * 0.25, 0.235, card ? AMBER : l]);
      }
  return build(cells, { rx: 0.62, ry: 0.72, scale: 0.98 });
}

function columns() {
  const cells: Cell[] = [];
  for (let x = 0; x < 9; x++)
    for (let z = 0; z < 9; z++) {
      const h = Math.max(2, Math.round(3 + (x + (8 - z)) * 0.75 + rand() * 4.5));
      for (let y = 0; y < h; y++)
        cells.push([(x - 4) * 0.44, y * 0.25 - 2.2, (z - 4) * 0.44, 0.24, y === h - 1 ? AMBER : Math.min(2, Math.floor((y / h) * 3))]);
    }
  return build(cells, { rx: 0.5, ry: -0.7, scale: 0.98 });
}

function loop() {
  const cells: Cell[] = Array.from({ length: COUNT }, (_, i) => [0, 0, 0, 0.2, Math.floor(i / 4) % 45 < 9 ? AMBER : teal()]);
  return build(cells, { rx: 0.3, ry: -0.45, scale: 1.02 }, (d, time) => {
    for (let i = 0; i < COUNT; i++) {
      const a = (Math.floor(i / 4) / 225) * Math.PI * 2 + time * 0.22;
      const k = 3 / (1 + Math.sin(a) ** 2);
      const c = i % 4;
      d[i * 4] = Math.cos(a) * k;
      d[i * 4 + 1] = Math.sin(a) * Math.cos(a) * k * 1.25 + (c < 2 ? -0.12 : 0.12);
      d[i * 4 + 2] = Math.sin(a) * 0.9 + (c % 2 ? -0.12 : 0.12);
    }
  });
}

/** Rings of blocks around the viewer. Scrolling flies the camera through them. */
function tunnel() {
  const near = 15, depth = 36;
  const spots = Array.from({ length: COUNT }, (_, i) => ({
    a: ((i % 30) / 30) * Math.PI * 2 + Math.floor(i / 30) * 0.13 + (rand() - 0.5) * 0.12,
    r: 4.6 + rand() * 1.5,
    z: (Math.floor(i / 30) / 30) * depth + rand() * 0.6,
    s: 0.2 + rand() * 0.3,
  }));
  const cells: Cell[] = spots.map(() => [0, 0, 0, 0.3, rand() < 0.12 ? AMBER : teal()]);
  return build(cells, { rx: 0, ry: 0, x: 0, y: 0 }, (d, time, { aspect, travel }) => {
    // An oval opening keeps the title clear on wide and narrow screens.
    const wide = Math.min(2.1, Math.max(1, aspect * 1.05));
    spots.forEach((p, i) => {
      const along = (((p.z + time * 0.9 + travel) % depth) + depth) % depth;
      const a = p.a + time * 0.03;
      d[i * 4] = Math.cos(a) * p.r * wide;
      d[i * 4 + 1] = Math.sin(a) * p.r;
      d[i * 4 + 2] = near - depth + along;
      // Blocks grow in from the far end instead of popping up.
      d[i * 4 + 3] = p.s * Math.min(1, along / 9);
    });
  });
}

function wave() {
  const cells: Cell[] = [];
  for (let x = 0; x < 30; x++)
    for (let z = 0; z < 30; z++) cells.push([(x - 14.5) * 0.62, 0, (z - 14.5) * 0.62, 0.42, rand() < 0.05 ? AMBER : teal()]);
  return build(cells, { rx: 0.2, ry: 0.5, x: 0, y: -4.1 }, (d, time) => {
    for (let i = 0; i < COUNT; i++) {
      const x = d[i * 4], z = d[i * 4 + 2];
      d[i * 4 + 1] = Math.sin(x * 0.55 + time * 0.8) * 0.42 + Math.cos(z * 0.5 + time * 0.6) * 0.42;
    }
  });
}

/** Order matters: 0 loader, 1 hero, 2-5 capabilities, 6 selected work, 7 contact. */
export const createFormations = () => [cube(), letterA(), network(), layers(), columns(), loop(), tunnel(), wave()];

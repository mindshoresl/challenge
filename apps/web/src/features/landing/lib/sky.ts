/**
 * What the sky of the home is made of. Pure functions: the same seed always gives the same sky,
 * so it looks the same on every visit and in every test.
 */

/** A small seeded generator (mulberry32): numbers from 0 to 1. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Positions are polar, around a pivot below the window: the whole sky turns slowly around it.
 * `distance` goes from 0 to 1, a share of the radius that reaches the farthest corner.
 */
export interface Star {
  angle: number;
  distance: number;
  size: number;
  /** How much it moves with the scroll: the nearer, the more. */
  depth: number;
  brightness: number;
  phase: number;
  speed: number;
  /** 0 white, 1 blue, 2 warm. */
  tint: 0 | 1 | 2;
}

export interface Constellation {
  angle: number;
  distance: number;
  /** Size, as a share of the shorter side of the window. */
  scale: number;
  tilt: number;
  points: readonly (readonly [number, number])[];
  lines: readonly (readonly [number, number])[];
}

export interface Asteroid {
  /** Starting place, as a share of the window. */
  x: number;
  y: number;
  /** Pixels per second, to the right. */
  speed: number;
  size: number;
  spin: number;
  turn: number;
  depth: number;
  /** Radii of its outline, as a share of `size`: what makes it irregular. */
  outline: number[];
}

export interface Sky {
  stars: Star[];
  constellations: Constellation[];
  asteroids: Asteroid[];
}

/** Real shapes, drawn simply: the Southern Cross, Cassiopeia, the Big Dipper and Orion. */
const SHAPES = [
  {
    points: [
      [0, -1],
      [0, 1],
      [-0.6, -0.1],
      [0.55, 0.05],
      [0.28, 0.45],
    ],
    lines: [
      [0, 1],
      [2, 3],
    ],
  },
  {
    points: [
      [-1, -0.2],
      [-0.5, 0.3],
      [0, -0.1],
      [0.5, 0.35],
      [1, -0.3],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    points: [
      [-1, 0.1],
      [-0.65, 0],
      [-0.3, 0.05],
      [0, 0.15],
      [0.1, 0.55],
      [0.6, 0.6],
      [0.65, 0.2],
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  {
    points: [
      [-0.45, -0.9],
      [0.5, -0.8],
      [-0.15, 0],
      [0, -0.05],
      [0.15, -0.1],
      [-0.5, 0.85],
      [0.45, 0.9],
      [0.02, -1.2],
    ],
    lines: [
      [7, 0],
      [7, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
    ],
  },
] as const;

/**
 * Seen from the pivot, the window is the band of angles straight up. The first four shapes sit
 * there; the other four wait on the far side and come in as the sky turns.
 */
const PLACES = [
  { angle: -2.2, distance: 0.72 },
  { angle: -1.75, distance: 0.86 },
  { angle: -1.3, distance: 0.66 },
  { angle: -0.95, distance: 0.84 },
  { angle: 0.4, distance: 0.75 },
  { angle: 1.2, distance: 0.8 },
  { angle: 2.1, distance: 0.7 },
  { angle: 2.9, distance: 0.82 },
];

export function createSky(random: () => number, starCount = 1600, asteroidCount = 9): Sky {
  const stars: Star[] = Array.from({ length: starCount }, () => {
    const near = random() > 0.9;
    return {
      angle: random() * Math.PI * 2,
      // The square root spreads them evenly over the disc.
      distance: Math.sqrt(random()),
      size: near ? 1.3 + random() * 1.1 : 0.5 + random() * 0.8,
      depth: near ? 0.6 + random() * 0.4 : random() * 0.4,
      brightness: near ? 0.75 + random() * 0.25 : 0.25 + random() * 0.5,
      phase: random() * Math.PI * 2,
      speed: 0.6 + random() * 2.2,
      tint: random() > 0.85 ? (random() > 0.5 ? 1 : 2) : 0,
    };
  });

  const constellations: Constellation[] = PLACES.map((place, index) => {
    const shape = SHAPES[index % SHAPES.length] ?? SHAPES[0];
    return {
      ...place,
      scale: 0.07 + random() * 0.04,
      tilt: (random() - 0.5) * 0.8,
      points: shape.points,
      lines: shape.lines,
    };
  });

  const asteroids: Asteroid[] = Array.from({ length: asteroidCount }, () => ({
    x: random(),
    y: 0.25 + random() * 0.5,
    speed: 4 + random() * 10,
    size: 1.5 + random() * 4.5,
    spin: (random() - 0.5) * 0.8,
    turn: random() * Math.PI * 2,
    depth: 0.4 + random() * 0.6,
    outline: Array.from({ length: 7 }, () => 0.65 + random() * 0.35),
  }));

  return { stars, constellations, asteroids };
}

/* The surface of the planet: 3D value noise sampled on a sphere, so it wraps with no seam. */

function hash(x: number, y: number, z: number, seed: number): number {
  let value =
    Math.imul(x, 374761393) ^
    Math.imul(y, 668265263) ^
    Math.imul(z, 1440670441) ^
    Math.imul(seed, 144665);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

const fade = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function noise(x: number, y: number, z: number, seed: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const u = fade(x - xi);
  const v = fade(y - yi);
  const w = fade(z - zi);
  const corner = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz, seed);

  return mix(
    mix(mix(corner(0, 0, 0), corner(1, 0, 0), u), mix(corner(0, 1, 0), corner(1, 1, 0), u), v),
    mix(mix(corner(0, 0, 1), corner(1, 0, 1), u), mix(corner(0, 1, 1), corner(1, 1, 1), u), v),
    w,
  );
}

function layered(x: number, y: number, z: number, seed: number, octaves: number): number {
  let sum = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let total = 0;
  for (let octave = 0; octave < octaves; octave += 1) {
    sum += amplitude * noise(x * frequency, y * frequency, z * frequency, seed + octave);
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return sum / total;
}

const smooth = (from: number, to: number, value: number) =>
  fade(Math.min(1, Math.max(0, (value - from) / (to - from))));

type Rgb = readonly [number, number, number];

const DEEP: Rgb = [5, 20, 52];
const SHALLOW: Rgb = [20, 66, 128];
const SHORE: Rgb = [30, 82, 104];
const HIGHLAND: Rgb = [88, 128, 146];
const ICE: Rgb = [196, 214, 240];
const CLOUD: Rgb = [222, 232, 252];

const blend = (a: Rgb, b: Rgb, t: number): Rgb => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

/**
 * An ocean world with clouds and ice caps, in the blues of the palette. RGBA pixels, laid out
 * as longitude from left to right and latitude from top to bottom.
 */
export function planetTexture(
  width: number,
  height: number,
  seed: number,
): Uint8ClampedArray<ArrayBuffer> {
  const pixels = new Uint8ClampedArray(width * height * 4);

  for (let row = 0; row < height; row += 1) {
    const latitude = ((row + 0.5) / height - 0.5) * Math.PI;
    const ring = Math.cos(latitude);
    const z = Math.sin(latitude);

    for (let column = 0; column < width; column += 1) {
      const longitude = ((column + 0.5) / width) * Math.PI * 2;
      const x = ring * Math.cos(longitude);
      const y = ring * Math.sin(longitude);

      const ground = layered(x * 2.2 + 7, y * 2.2, z * 2.2, seed, 4);
      // Stretched along the latitude, so the clouds run in bands.
      const air = layered(x * 2.6, y * 2.6, z * 6 + 3, seed + 11, 3);

      let colour =
        ground < 0.52
          ? blend(DEEP, SHALLOW, (ground / 0.52) ** 2)
          : blend(SHORE, HIGHLAND, smooth(0.52, 0.75, ground));
      colour = blend(colour, ICE, smooth(0.82, 0.92, Math.abs(z) + (ground - 0.5) * 0.2));
      colour = blend(colour, CLOUD, smooth(0.55, 0.78, air) * 0.8);

      const index = (row * width + column) * 4;
      pixels[index] = colour[0];
      pixels[index + 1] = colour[1];
      pixels[index + 2] = colour[2];
      pixels[index + 3] = 255;
    }
  }

  return pixels;
}

/** `#rrggbb` with transparency, for the canvas. */
export function withAlpha(hex: string, alpha: number): string {
  const value = Number.parseInt(hex.replace('#', ''), 16);
  return `rgb(${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255} / ${alpha})`;
}

/** From one value to another, eased at both ends; `t` goes from 0 to 1. */
export function between(from: number, to: number, t: number): number {
  return mix(from, to, fade(Math.min(1, Math.max(0, t))));
}

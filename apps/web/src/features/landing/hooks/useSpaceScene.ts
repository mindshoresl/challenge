import { type RefObject, useEffect } from 'react';
import { between, createRandom, createSky, planetTexture, withAlpha } from '../lib/sky';

const TEXTURE_WIDTH = 256;
const TEXTURE_HEIGHT = 128;
/** The planet is drawn at this size apart, and scaled onto the scene. */
const SPHERE_SIZE = 512;
/** Radians per second: the whole sky takes about seventeen minutes to turn once. */
const SKY_TURN = 0.006;
/** Turns per second of the planet: one every ninety seconds. */
const PLANET_TURN = 1 / 90;
const MOON_TURN = 0.22;
/** Scene time of the first frame, so the sky already looks lived in. */
const START = 30;

interface Palette {
  void: string;
  canvas: string;
  surface: string;
  field: string;
  ink: string;
  accent: string;
  accentStrong: string;
  flare: string;
}

/** A meteor crosses in under a second; a comet takes its time. */
interface Streak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  length: number;
  comet: boolean;
}

/** A spacecraft crossing the sky: a satellite with its solar panels, or a probe with its dish. */
interface Craft {
  kind: 'satellite' | 'probe';
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Size of the body, in pixels. */
  size: number;
  facing: number;
  spin: number;
  age: number;
  life: number;
}

/** The same colours as the rest of the page, read from its tokens. */
function readPalette(): Palette {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) =>
    styles.getPropertyValue(`--color-o-${name}`).trim() || fallback;

  return {
    void: read('void', '#02050f'),
    canvas: read('canvas', '#050b1f'),
    surface: read('surface', '#0b1636'),
    field: read('field', '#5a72b0'),
    ink: read('ink', '#eaf0ff'),
    accent: read('accent', '#3fb6ff'),
    accentStrong: read('accent-strong', '#8fd3ff'),
    flare: read('flare', '#ffd88a'),
  };
}

/** The surface twice side by side, so a turn can always read a whole slice. */
function buildTexture(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_WIDTH * 2;
  canvas.height = TEXTURE_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) return canvas;

  const image = new ImageData(planetTexture(TEXTURE_WIDTH, TEXTURE_HEIGHT, 7), TEXTURE_WIDTH);
  context.putImageData(image, 0, 0);
  context.putImageData(image, TEXTURE_WIDTH, 0);
  return canvas;
}

/**
 * Where the planet is. At the top of the home it hangs beside the text; one screen down the
 * camera has dropped to its horizon, which fills the bottom of the window.
 */
function planetPlace(width: number, height: number, progress: number) {
  const wide = width >= 768;
  const start = wide
    ? { x: width * 0.76, y: height * 0.55, r: Math.min(width * 0.22, height * 0.36) }
    : { x: width * 0.8, y: height * 0.95, r: width * 0.5 };
  const endRadius = wide ? width * 0.95 : width * 1.7;

  return {
    x: between(start.x, width * 0.5, progress),
    y: between(start.y, height * 0.87 + endRadius, progress),
    r: between(start.r, endRadius, progress),
  };
}

/**
 * Draws a spacecraft centred on the origin, facing right; the caller moves and turns the
 * context. Flat shapes in the colours of the page, so it reads as part of the same sky.
 */
function drawCraft(
  context: CanvasRenderingContext2D,
  craft: Craft,
  palette: Palette,
  time: number,
) {
  const unit = craft.size;
  context.lineWidth = Math.max(0.8, unit * 0.06);

  if (craft.kind === 'satellite') {
    // Two solar wings on a boom, with the cells marked.
    context.strokeStyle = palette.field;
    context.beginPath();
    context.moveTo(-unit * 1.5, 0);
    context.lineTo(unit * 1.5, 0);
    context.stroke();
    for (const side of [-1, 1]) {
      const from = side * unit * 0.45;
      const to = side * unit * 1.5;
      context.fillStyle = withAlpha(palette.accent, 0.55);
      context.fillRect(Math.min(from, to), -unit * 0.32, Math.abs(to - from), unit * 0.64);
      context.strokeStyle = withAlpha(palette.accentStrong, 0.7);
      context.strokeRect(Math.min(from, to), -unit * 0.32, Math.abs(to - from), unit * 0.64);
      context.beginPath();
      for (const cell of [1, 2]) {
        const x = from + ((to - from) * cell) / 3;
        context.moveTo(x, -unit * 0.32);
        context.lineTo(x, unit * 0.32);
      }
      context.stroke();
    }
    // The body, wrapped in gold foil.
    context.fillStyle = withAlpha(palette.flare, 0.85);
    context.fillRect(-unit * 0.3, -unit * 0.42, unit * 0.6, unit * 0.84);
  } else {
    // A long boom with its power source, and the dish that points home.
    context.strokeStyle = palette.field;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(unit * 1.7, unit * 0.55);
    context.moveTo(0, 0);
    context.lineTo(-unit * 1.3, unit * 0.4);
    context.stroke();
    context.fillStyle = palette.field;
    context.fillRect(unit * 1.55, unit * 0.42, unit * 0.36, unit * 0.26);
    context.fillStyle = withAlpha(palette.flare, 0.8);
    context.fillRect(-unit * 0.26, -unit * 0.1, unit * 0.52, unit * 0.36);
    context.fillStyle = withAlpha(palette.ink, 0.9);
    context.beginPath();
    context.ellipse(0, -unit * 0.32, unit * 0.75, unit * 0.22, 0, Math.PI, 0);
    context.closePath();
    context.fill();
    context.strokeStyle = withAlpha(palette.ink, 0.9);
    context.beginPath();
    context.moveTo(0, -unit * 0.32);
    context.lineTo(0, -unit * 0.75);
    context.stroke();
  }

  // A beacon that blinks once a second.
  if ((time + craft.age) % 1 < 0.12) {
    context.fillStyle = palette.ink;
    context.beginPath();
    context.arc(0, unit * 0.5, Math.max(1, unit * 0.1), 0, Math.PI * 2);
    context.fill();
  }
}

/**
 * Draws the sky of the home on a canvas: stars and constellations turning slowly, a far sun
 * that lights nothing else, asteroids, meteors, a comet, satellites and probes now and then, and
 * a planet that spins with its moon. The scroll moves the camera. Nothing moves for whoever asks
 * for less movement; then the canvas is only drawn again when the scroll or its size change.
 */
export function useSpaceScene(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  trackRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    // Tests have no `matchMedia` nor a real canvas: the page works without the sky.
    if (!canvas || !track || typeof window.matchMedia !== 'function') return;
    const context = canvas.getContext('2d');
    const sphere = document.createElement('canvas');
    sphere.width = SPHERE_SIZE;
    sphere.height = SPHERE_SIZE;
    const sphereContext = sphere.getContext('2d');
    if (!context || !sphereContext) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const palette = readPalette();
    const tints = [palette.ink, palette.accentStrong, palette.flare];
    const sky = createSky(createRandom(20260718));
    const streaks: Streak[] = [];
    const crafts: Craft[] = [];
    let texture: HTMLCanvasElement | null = null;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let time = START;
    let nextMeteor = START + 2;
    let nextComet = START + 5;
    let nextCraft = START + 3;
    let nextKind: Craft['kind'] = 'satellite';
    let drawnTurn = -1;
    let lastTop = Number.NaN;
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      width = box.width;
      height = box.height;
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      lastTop = Number.NaN;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    // The surface costs a few milliseconds: it waits until the page is on screen.
    const building = window.setTimeout(() => {
      texture = buildTexture();
      drawnTurn = -1;
      lastTop = Number.NaN;
    }, 300);

    const spawn = () => {
      if (time >= nextMeteor) {
        // Down and to the left, fast.
        const angle = Math.PI * (0.7 + Math.random() * 0.12);
        const speed = 900 + Math.random() * 500;
        streaks.push({
          x: width * (0.4 + Math.random() * 0.6),
          y: height * Math.random() * 0.5,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: 0.45 + Math.random() * 0.35,
          length: 90 + Math.random() * 80,
          comet: false,
        });
        nextMeteor = time + 2.5 + Math.random() * 5;
      }
      if (time >= nextComet) {
        // Down and to the right, slowly, from the upper edge.
        const angle = 0.3 + Math.random() * 0.3;
        const speed = 60 + Math.random() * 50;
        streaks.push({
          x: width * (0.35 + Math.random() * 0.35),
          y: -40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: (width * 0.9) / speed,
          length: 160 + Math.random() * 120,
          comet: true,
        });
        nextComet = time + 18 + Math.random() * 14;
      }
      if (time >= nextCraft) {
        // From one side to the other across the upper sky; a probe drifts slower than a satellite.
        const satellite = nextKind === 'satellite';
        const direction = Math.random() < 0.5 ? 1 : -1;
        const speed = satellite ? 38 + Math.random() * 30 : 16 + Math.random() * 12;
        crafts.push({
          kind: nextKind,
          x: direction > 0 ? -60 : width + 60,
          y: height * (0.08 + Math.random() * 0.32),
          vx: direction * speed,
          vy: (Math.random() - 0.5) * speed * 0.25,
          size: satellite ? 9 + Math.random() * 5 : 11 + Math.random() * 4,
          facing: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * (satellite ? 0.3 : 0.1),
          age: 0,
          life: (width + 120) / speed,
        });
        nextKind = satellite ? 'probe' : 'satellite';
        nextCraft = time + 16 + Math.random() * 14;
      }
    };

    /** The texture wrapped on a sphere, column by column, then its night side and air. */
    const renderSphere = (turn: number) => {
      const half = SPHERE_SIZE / 2;
      sphereContext.clearRect(0, 0, SPHERE_SIZE, SPHERE_SIZE);
      sphereContext.save();
      sphereContext.beginPath();
      sphereContext.arc(half, half, half, 0, Math.PI * 2);
      sphereContext.clip();

      if (texture) {
        const columnWidth = 2;
        for (let column = 0; column < SPHERE_SIZE; column += columnWidth) {
          const across = (column + columnWidth / 2 - half) / half;
          const depth = Math.sqrt(Math.max(0, 1 - across * across));
          if (depth <= 0) continue;
          const longitude = Math.asin(across) / (Math.PI * 2);
          const source = ((((turn + longitude) % 1) + 1) % 1) * TEXTURE_WIDTH;
          // Near the edge a thin column shows a wide strip of surface.
          const sourceWidth = Math.min(
            TEXTURE_WIDTH / 4,
            Math.max(0.5, (columnWidth / half / depth / (Math.PI * 2)) * TEXTURE_WIDTH),
          );
          const columnHeight = depth * half;
          sphereContext.drawImage(
            texture,
            source,
            0,
            sourceWidth,
            TEXTURE_HEIGHT,
            column,
            half - columnHeight,
            columnWidth,
            columnHeight * 2,
          );
        }
      } else {
        sphereContext.fillStyle = palette.surface;
        sphereContext.fillRect(0, 0, SPHERE_SIZE, SPHERE_SIZE);
      }

      // Lit from the upper right, where the far sun is.
      const light = sphereContext.createRadialGradient(
        half * 1.45,
        half * 0.55,
        0,
        half * 1.2,
        half * 0.8,
        SPHERE_SIZE * 0.95,
      );
      light.addColorStop(0, 'rgb(255 255 255 / 0.1)');
      light.addColorStop(0.35, withAlpha(palette.void, 0));
      light.addColorStop(0.7, withAlpha(palette.void, 0.7));
      light.addColorStop(1, withAlpha(palette.void, 0.96));
      sphereContext.fillStyle = light;
      sphereContext.fillRect(0, 0, SPHERE_SIZE, SPHERE_SIZE);

      const air = sphereContext.createRadialGradient(half, half, half * 0.78, half, half, half);
      air.addColorStop(0, withAlpha(palette.accent, 0));
      air.addColorStop(1, withAlpha(palette.accent, 0.35));
      sphereContext.fillStyle = air;
      sphereContext.fillRect(0, 0, SPHERE_SIZE, SPHERE_SIZE);
      sphereContext.restore();
    };

    const draw = (step: number) => {
      const top = track.getBoundingClientRect().top;
      // Where the home starts on the page: under the header.
      const start = top + window.scrollY;
      const progress = still.matches
        ? 0
        : Math.min(1, Math.max(0, (start - top) / Math.max(1, height - start)));
      const lift = progress * height * 0.35;

      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.globalAlpha = 1;
      const backdrop = context.createLinearGradient(0, 0, 0, height);
      backdrop.addColorStop(0, palette.void);
      backdrop.addColorStop(1, palette.canvas);
      context.fillStyle = backdrop;
      context.fillRect(0, 0, width, height);

      // The sun, far away: a point with a small halo that lights nothing around it.
      const sunX = width * (width >= 768 ? 0.9 : 0.86);
      const sunY = height * 0.11 - lift * 0.08;
      const halo = context.createRadialGradient(sunX, sunY, 0, sunX, sunY, 80);
      halo.addColorStop(0, withAlpha(palette.flare, 0.35));
      halo.addColorStop(0.15, withAlpha(palette.flare, 0.12));
      halo.addColorStop(1, withAlpha(palette.flare, 0));
      context.fillStyle = halo;
      context.fillRect(sunX - 80, sunY - 80, 160, 160);
      context.strokeStyle = withAlpha(palette.flare, 0.3);
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(sunX - 36, sunY);
      context.lineTo(sunX + 36, sunY);
      context.moveTo(sunX, sunY - 22);
      context.lineTo(sunX, sunY + 22);
      context.stroke();
      context.fillStyle = '#fff6dc';
      context.beginPath();
      context.arc(sunX, sunY, 3.2, 0, Math.PI * 2);
      context.fill();

      // The sky turns around a point below the window.
      const pivotX = width / 2;
      const pivotY = height * 1.25;
      const reach = Math.hypot(width / 2, pivotY);
      const turn = time * SKY_TURN;

      for (const star of sky.stars) {
        const angle = star.angle + turn;
        const x = pivotX + Math.cos(angle) * star.distance * reach;
        const y = pivotY + Math.sin(angle) * star.distance * reach - lift * star.depth;
        if (x < -3 || x > width + 3 || y < -3 || y > height + 3) continue;
        context.globalAlpha =
          star.brightness * (0.65 + 0.35 * Math.sin(time * star.speed + star.phase));
        context.fillStyle = tints[star.tint] ?? palette.ink;
        if (star.size < 1.6) {
          context.fillRect(x, y, star.size, star.size);
        } else {
          context.beginPath();
          context.arc(x, y, star.size / 2, 0, Math.PI * 2);
          context.fill();
        }
      }

      const unit = Math.max(Math.min(width, height), 480);
      for (const constellation of sky.constellations) {
        const angle = constellation.angle + turn;
        const centreX = pivotX + Math.cos(angle) * constellation.distance * reach;
        const centreY = pivotY + Math.sin(angle) * constellation.distance * reach - lift * 0.5;
        const size = constellation.scale * unit;
        if (
          centreX < -size * 2 ||
          centreX > width + size * 2 ||
          centreY < -size * 2 ||
          centreY > height + size * 2
        ) {
          continue;
        }
        const spin = constellation.tilt + turn;
        const cos = Math.cos(spin);
        const sin = Math.sin(spin);
        const points = constellation.points.map(([px, py]) => [
          centreX + (px * cos - py * sin) * size,
          centreY + (px * sin + py * cos) * size,
        ]);

        context.globalAlpha = 0.35;
        context.strokeStyle = palette.field;
        context.beginPath();
        for (const [from, to] of constellation.lines) {
          const a = points[from];
          const b = points[to];
          if (!a || !b) continue;
          context.moveTo(a[0] ?? 0, a[1] ?? 0);
          context.lineTo(b[0] ?? 0, b[1] ?? 0);
        }
        context.stroke();
        context.globalAlpha = 0.95;
        context.fillStyle = palette.ink;
        for (const [x = 0, y = 0] of points) {
          context.beginPath();
          context.arc(x, y, 1.6, 0, Math.PI * 2);
          context.fill();
        }
      }

      const span = width + 40;
      context.fillStyle = palette.field;
      for (const rock of sky.asteroids) {
        const x = ((((rock.x * span + time * rock.speed) % span) + span) % span) - 20;
        const y = rock.y * height - lift * rock.depth;
        const facing = rock.turn + time * rock.spin;
        context.globalAlpha = 0.55 + rock.depth * 0.3;
        context.beginPath();
        rock.outline.forEach((radius, index) => {
          const angle = facing + (index / rock.outline.length) * Math.PI * 2;
          const px = x + Math.cos(angle) * radius * rock.size;
          const py = y + Math.sin(angle) * radius * rock.size;
          if (index === 0) {
            context.moveTo(px, py);
          } else {
            context.lineTo(px, py);
          }
        });
        context.closePath();
        context.fill();
      }

      context.lineCap = 'round';
      for (let index = streaks.length - 1; index >= 0; index -= 1) {
        const streak = streaks[index];
        if (!streak) continue;
        streak.age += step;
        streak.x += streak.vx * step;
        streak.y += streak.vy * step;
        if (streak.age > streak.life || streak.y > height + 200 || streak.x < -300) {
          streaks.splice(index, 1);
          continue;
        }
        const speed = Math.hypot(streak.vx, streak.vy);
        const tailX = streak.x - (streak.vx / speed) * streak.length;
        const tailY = streak.y - (streak.vy / speed) * streak.length;
        const strength = streak.comet ? 1 : Math.sin((Math.PI * streak.age) / streak.life);
        const trail = context.createLinearGradient(streak.x, streak.y, tailX, tailY);
        trail.addColorStop(0, withAlpha(palette.ink, 0.9 * strength));
        trail.addColorStop(0.2, withAlpha(palette.accentStrong, 0.4 * strength));
        trail.addColorStop(1, withAlpha(palette.accentStrong, 0));
        context.globalAlpha = 1;
        context.strokeStyle = trail;
        context.lineWidth = streak.comet ? 2 : 1.4;
        context.beginPath();
        context.moveTo(streak.x, streak.y);
        context.lineTo(tailX, tailY);
        context.stroke();
        if (streak.comet) {
          context.globalAlpha = 0.15;
          context.lineWidth = 7;
          context.stroke();
          context.globalAlpha = 1;
          const head = context.createRadialGradient(streak.x, streak.y, 0, streak.x, streak.y, 9);
          head.addColorStop(0, withAlpha(palette.ink, 0.95));
          head.addColorStop(1, withAlpha(palette.accentStrong, 0));
          context.fillStyle = head;
          context.fillRect(streak.x - 9, streak.y - 9, 18, 18);
        }
      }

      context.lineCap = 'butt';
      for (let index = crafts.length - 1; index >= 0; index -= 1) {
        const craft = crafts[index];
        if (!craft) continue;
        craft.age += step;
        craft.x += craft.vx * step;
        craft.y += craft.vy * step;
        craft.facing += craft.spin * step;
        if (craft.age > craft.life) {
          crafts.splice(index, 1);
          continue;
        }
        context.save();
        context.globalAlpha = 0.9;
        context.translate(craft.x, craft.y - lift * 0.6);
        context.rotate(craft.facing);
        drawCraft(context, craft, palette, time);
        context.restore();
      }

      const planet = planetPlace(width, height, progress);
      const moonAngle = time * MOON_TURN + 1.2;
      const orbitX = Math.cos(moonAngle) * planet.r * 1.6;
      const orbitY = Math.sin(moonAngle) * planet.r * 0.34;
      const tilt = -0.22;
      const moon = {
        x: planet.x + orbitX * Math.cos(tilt) - orbitY * Math.sin(tilt),
        y: planet.y + orbitX * Math.sin(tilt) + orbitY * Math.cos(tilt),
        r: Math.max(4, planet.r * 0.085),
        // On the far half of its orbit the planet hides it.
        behind: Math.sin(moonAngle) < 0,
      };
      const drawMoon = () => {
        const shade = context.createRadialGradient(
          moon.x + moon.r * 0.35,
          moon.y - moon.r * 0.35,
          moon.r * 0.1,
          moon.x,
          moon.y,
          moon.r,
        );
        shade.addColorStop(0, '#e4ebfa');
        shade.addColorStop(0.55, palette.field);
        shade.addColorStop(1, palette.canvas);
        context.globalAlpha = 1 - progress;
        context.fillStyle = shade;
        context.beginPath();
        context.arc(moon.x, moon.y, moon.r, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 1;
      };

      if (moon.behind) drawMoon();

      const glow = context.createRadialGradient(
        planet.x,
        planet.y,
        planet.r * 0.92,
        planet.x,
        planet.y,
        planet.r * 1.16,
      );
      glow.addColorStop(0, withAlpha(palette.accent, 0.3));
      glow.addColorStop(1, withAlpha(palette.accent, 0));
      context.globalAlpha = 1;
      context.fillStyle = glow;
      context.beginPath();
      context.arc(planet.x, planet.y, planet.r * 1.16, 0, Math.PI * 2);
      context.fill();

      const planetTurn = time * PLANET_TURN;
      if (drawnTurn < 0 || Math.abs(planetTurn - drawnTurn) > 0.0005) {
        renderSphere(planetTurn);
        drawnTurn = planetTurn;
      }
      context.drawImage(
        sphere,
        planet.x - planet.r,
        planet.y - planet.r,
        planet.r * 2,
        planet.r * 2,
      );
      context.strokeStyle = withAlpha(palette.accentStrong, 0.55);
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(planet.x, planet.y, planet.r, -Math.PI * 0.85, Math.PI * 0.05);
      context.stroke();

      if (!moon.behind) drawMoon();
    };

    const loop = (now: number) => {
      const step = Math.min(0.05, (now - last) / 1000);
      last = now;
      const top = track.getBoundingClientRect().top;

      if (!still.matches) {
        time += step;
        spawn();
        draw(step);
      } else if (top !== lastTop) {
        draw(0);
      }
      lastTop = top;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(building);
      observer.disconnect();
    };
  }, [canvasRef, trackRef]);
}

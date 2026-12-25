"use client";

import { useAnimate } from "motion/react-mini";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { Theme } from "../content/types";

/*
 * The seasonal effects (see GLOSSARY.md): snowfall at Christmas, occasional
 * firework bursts at New Year. The theme is read from html[data-theme] —
 * set pre-paint by the SeasonScript — via useSyncExternalStore: the server
 * snapshot is "regular", so the server HTML, the hydration render and
 * no-JS visitors all match (nothing renders, no hydration mismatch), and
 * the client re-reads the attribute right after hydration. The subscription
 * is a MutationObserver on the attribute, so the theme opt-out click
 * (#30, which resets it to "regular") stops the effects instantly. Reduced motion
 * renders nothing at all.
 *
 * The animations run through `useAnimate` from motion's mini entry —
 * Motion's own WAAPI-driven animator (native element.animate, no
 * JavaScript animation loop) — which keeps the route's JS inside its
 * budget where the full motion/react entry does not (ADR 0002). The mini
 * animator hands each keyframe name straight to element.animate, so only
 * real CSS properties move: motion's `x` / `y` shorthands are silently
 * ignored there, and every movement below is a `transform` keyframe. The
 * overlay paints in front of the content — fixed, pointer-events none,
 * aria-hidden — so snow and fireworks stay visible over the dark hero and
 * the cards without blocking a single click or reaching screen readers.
 */

function readTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return value === "christmas" || value === "newyear" ? value : "regular";
}

function subscribeToTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

/** The server snapshot: no theme is ever rendered on the server. */
function getServerTheme(): Theme {
  return "regular";
}

function readReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** The server snapshot: no effects are ever rendered on the server. */
function getServerReducedMotion(): boolean {
  return true;
}

/** Deterministic PRNG so flakes and bursts never re-randomize. */
function mulberry32(seed: number): () => number {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLAKE_COUNT = 14;
const FLAKE_SEED = 20251201;
const BURST_SEED = 20251231;

interface Flake {
  readonly left: number; // vw
  readonly size: number; // px
  readonly duration: number; // s
  readonly delay: number; // s, negative: already mid-fall at mount
  readonly opacity: number;
  readonly drift: number; // vw of horizontal sway
}

function makeFlakes(): Flake[] {
  const rand = mulberry32(FLAKE_SEED);
  return Array.from({ length: FLAKE_COUNT }, () => ({
    left: rand() * 100,
    size: 3 + rand() * 4,
    duration: 7 + rand() * 6,
    delay: -rand() * 13,
    opacity: 0.4 + rand() * 0.5,
    drift: (rand() - 0.5) * 6,
  }));
}

interface Particle {
  readonly angle: number; // rad
  readonly distance: number; // px
}

interface Burst {
  readonly x: number; // vw origin
  readonly y: number; // vh origin
  readonly delay: number; // s before the first burst
  readonly repeatDelay: number; // s of quiet between bursts
  readonly particles: readonly Particle[];
}

/** One particle with the burst it belongs to, in render order. */
interface BurstParticle {
  readonly burst: Burst;
  readonly particle: Particle;
}

const PARTICLES_PER_BURST = 12;

function makeBursts(): Burst[] {
  const rand = mulberry32(BURST_SEED);
  const origins = [
    { x: 18, y: 28, delay: 0.6, repeatDelay: 6 },
    { x: 76, y: 22, delay: 3.2, repeatDelay: 9 },
    { x: 46, y: 58, delay: 5.4, repeatDelay: 7.5 },
  ];
  return origins.map((origin) => ({
    ...origin,
    particles: Array.from({ length: PARTICLES_PER_BURST }, (_, i) => ({
      angle: (i / PARTICLES_PER_BURST) * Math.PI * 2 + rand() * 0.5,
      distance: 60 + rand() * 80,
    })),
  }));
}

export function SeasonalEffects() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    readTheme,
    getServerTheme,
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    readReducedMotion,
    getServerReducedMotion,
  );
  const [scope, animate] = useAnimate();
  const flakes = useMemo(() => makeFlakes(), []);
  const bursts = useMemo(() => makeBursts(), []);
  // Flattened in the order the particles render, so the effect can pair
  // each [data-particle] element with its data by index, as flakes do.
  const particles = useMemo<BurstParticle[]>(
    () =>
      bursts.flatMap((burst) =>
        burst.particles.map((particle) => ({ burst, particle })),
      ),
    [bursts],
  );

  useEffect(() => {
    const root = scope.current as HTMLElement | null;
    if (!root || theme === "regular" || reducedMotion) return;

    if (theme === "christmas") {
      const controls = Array.from(
        root.querySelectorAll<HTMLElement>("[data-flake]"),
      ).map((element, i) => {
        const flake = flakes[i];
        return animate(
          element,
          {
            // Three evenly spaced keyframes: the fall stays linear
            // (-5 → 50 → 105 vh) while the sway peaks halfway down.
            transform: [
              "translate(0vw, -5vh)",
              `translate(${flake.drift}vw, 50vh)`,
              "translate(0vw, 105vh)",
            ],
          },
          {
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: "linear",
          },
        );
      });
      return () => controls.forEach((control) => control.stop());
    }

    const controls = Array.from(
      root.querySelectorAll<HTMLElement>("[data-particle]"),
    ).map((element, i) => {
      const { burst, particle } = particles[i];
      return animate(
        element,
        {
          transform: [
            "translate(0px, 0px)",
            `translate(${Math.cos(particle.angle) * particle.distance}px, ${Math.sin(particle.angle) * particle.distance}px)`,
          ],
          opacity: [0, 1, 1, 0],
        },
        {
          duration: 1.4,
          delay: burst.delay,
          repeat: Infinity,
          repeatDelay: burst.repeatDelay,
          ease: "easeOut",
        },
      );
    });
    return () => controls.forEach((control) => control.stop());
  }, [theme, reducedMotion, scope, animate, flakes, particles]);

  if (theme === "regular" || reducedMotion) return null;

  return (
    <div
      ref={scope}
      aria-hidden="true"
      data-seasonal-effects={theme}
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 70,
      }}
    >
      {theme === "christmas"
        ? flakes.map((flake, i) => (
            <span
              key={i}
              data-flake
              style={{
                position: "absolute",
                top: 0,
                left: `${flake.left}vw`,
                width: flake.size,
                height: flake.size,
                borderRadius: "50%",
                background: "white",
                // A soft ink edge so a flake shows on the cream canvas as
                // well as on the dark hero (#30); ink follows the theme.
                boxShadow:
                  "0 0 0 1px color-mix(in oklch, var(--color-ink) 30%, transparent), 0 0 3px color-mix(in oklch, var(--color-ink) 25%, transparent)",
                opacity: flake.opacity,
              }}
            />
          ))
        : bursts.map((burst, bi) => (
            <span
              key={bi}
              style={{
                position: "absolute",
                left: `${burst.x}vw`,
                top: `${burst.y}vh`,
              }}
            >
              {burst.particles.map((_, pi) => (
                <span
                  key={pi}
                  data-particle
                  style={{
                    position: "absolute",
                    // Hidden until its burst's first frame: the animation
                    // waits burst.delay seconds before it starts (#30).
                    opacity: 0,
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: "var(--color-accent)",
                  }}
                />
              ))}
            </span>
          ))}
    </div>
  );
}

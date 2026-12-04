/**
 * Mutable scene state shared by the R3F scene (reads it every frame) and the
 * GSAP timelines / ScrollTriggers (tween it). Plain object: no React re-render.
 */
export type OceanController = {
  swell: number; // height of the travelling crest
  crestX: number; // x position of the crest
  camY: number;
  camZ: number;
  lookY: number;
  surferX: number;
  surferDive: number; // 0 = riding, 1 = under water
  surferOpacity: number;
  particles: number; // 0..1 opacity
  depth: number; // 0 surface → 1 underwater tint (scroll dive)
  idle: boolean; // hero idle animation (crest + surfer loop)
};

export function createController(intro: boolean): OceanController {
  return {
    swell: intro ? 0 : 0.55,
    crestX: intro ? -16 : 0,
    camY: intro ? 7 : 2.4,
    camZ: intro ? 15 : 7.5,
    lookY: 0,
    surferX: -11,
    surferDive: 0,
    surferOpacity: intro ? 0 : 1,
    particles: intro ? 0 : 1,
    depth: 0,
    idle: !intro,
  };
}

/** Height of the travelling swell at x (same formula as the vertex shader). */
export function swellHeight(c: OceanController, x: number): number {
  const d = x - c.crestX;
  return c.swell * 1.6 * Math.exp(-(d * d) / 6.5);
}

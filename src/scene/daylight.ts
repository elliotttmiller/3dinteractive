import { Color, Vector3 } from 'three';

export interface Daylight {
  sun: Vector3;
  sunColor: Color;
  sunIntensity: number;
  zenith: Color;
  horizon: Color;
  ground: Color;
  ambient: number;
  /** 0 in daylight, 1 at night: drives lamps, lit windows and bloom. */
  night: number;
}

const mix = (a: string, b: string, t: number) => new Color(a).lerp(new Color(b), t);
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Art-directed sun path for an hour between 6 and 21. Not an astronomical model. */
export function daylight(hour: number): Daylight {
  const t = (hour - 6) / 13.5;
  const elevation = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 0.95;
  const azimuth = -1.7 + t * 3.4;
  const night = Math.max(smooth(17.5, 20, hour), 1 - smooth(5.8, 7, hour));
  const golden = (1 - smooth(0.15, 0.6, elevation)) * (1 - night);
  const sun = night > 0.7
    ? new Vector3(-0.5, 0.65, -0.55)
    : new Vector3(Math.sin(azimuth) * Math.cos(elevation), Math.max(0.08, Math.sin(elevation)), Math.cos(azimuth) * Math.cos(elevation));
  return {
    sun: sun.normalize(),
    sunColor: mix('#fff1da', '#ff9a52', golden).lerp(new Color('#8fa8e8'), night),
    sunIntensity: (2.9 - golden * 0.7) * (1 - night) + 0.5 * night,
    zenith: mix('#4f86bd', '#41609b', golden).lerp(new Color('#060b1c'), night),
    horizon: mix('#cfe0e4', '#f4b98a', golden).lerp(new Color('#1c2a47'), night),
    ground: mix('#5b6a4c', '#6a5238', golden).lerp(new Color('#0c1310'), night),
    ambient: 0.55 * (1 - night) + 0.35 * night,
    night,
  };
}

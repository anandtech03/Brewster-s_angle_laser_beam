import {
  BrewsterPhysicsResult,
  MaterialOption,
  MediumOption,
} from '../types/lab';

export const MEDIUM_OPTIONS: MediumOption[] = [
  { id: 'air', name: 'Air (µ = 1)', mu: 1.0 },
  { id: 'helium', name: 'Helium (µ = 1.000036)', mu: 1.000036 },
  { id: 'hydrogen', name: 'Hydrogen (µ = 1.000132)', mu: 1.000132 },
  { id: 'co2', name: 'Carbon Dioxide (µ = 1.00045)', mu: 1.00045 },
];

export const MATERIAL_OPTIONS: MaterialOption[] = [
  { id: 'topaz', name: 'Topaz (µ = 1.607)', mu: 1.607, color: '#bae6fd' },
  { id: 'crown', name: 'Crown Glass (µ = 1.52)', mu: 1.52, color: '#cbd5e1' },
  { id: 'flint', name: 'Flint Glass (µ = 1.57)', mu: 1.57, color: '#ddd6fe' },
];

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Dynamic Brewster's angle: theta_B = atan(mu2 / mu1)
 */
export function computeBrewsterAngle(mu1: number, mu2: number): number {
  return radToDeg(Math.atan(mu2 / mu1));
}

/**
 * Snell's Law refraction angle: mu1 * sin(theta1) = mu2 * sin(theta2)
 */
export function computeRefractionAngle(
  incidentDeg: number,
  mu1: number,
  mu2: number
): number {
  const absAngle = Math.max(0, Math.min(89.9, Math.abs(incidentDeg)));
  const sinTheta2 = (mu1 / mu2) * Math.sin(degToRad(absAngle));
  const clamped = Math.max(-1, Math.min(1, sinTheta2));
  return radToDeg(Math.asin(clamped));
}

/**
 * Computes all physical quantities dynamically:
 * - Brewster's angle: atan(mu2 / mu1)
 * - Snell's refraction angle
 * - Fresnel Rp & Rs reflectances
 * - Amrita Detector Current Output: I = 1 + 10 * (1 - exp(-(|theta| - thetaB)^2 / 450))
 */
export function computeBrewsterPhysics(params: {
  plateAngleDeg: number;
  mu1: number;
  mu2: number;
}): BrewsterPhysicsResult {
  const { mu1, mu2 } = params;
  const plateAngleDeg = Math.max(-90, Math.min(90, params.plateAngleDeg));
  const incidentAngleDeg = Math.abs(plateAngleDeg);

  const brewsterAngleDeg = computeBrewsterAngle(mu1, mu2);
  const refractionAngleDeg = computeRefractionAngle(incidentAngleDeg, mu1, mu2);

  const th1 = degToRad(Math.min(89.9, incidentAngleDeg));
  const th2 = degToRad(refractionAngleDeg);
  const cos1 = Math.cos(th1);
  const cos2 = Math.cos(th2);

  const rpDen = mu2 * cos1 + mu1 * cos2;
  const rp = rpDen === 0 ? 1 : Math.pow((mu2 * cos1 - mu1 * cos2) / rpDen, 2);

  const rsDen = mu1 * cos1 + mu2 * cos2;
  const rs = rsDen === 0 ? 1 : Math.pow((mu1 * cos1 - mu2 * cos2) / rsDen, 2);

  // Exact Amrita Current Output Unit characteristic curve
  const delta = incidentAngleDeg - brewsterAngleDeg;
  const detectorCurrentMa = 1.0 + 10.0 * (1.0 - Math.exp(-(delta * delta) / 450.0));

  const reflRefrAngleDeg = 180 - (incidentAngleDeg + refractionAngleDeg);
  const isAtBrewster = Math.abs(delta) <= 0.15;
  const isPerpendicular = Math.abs(reflRefrAngleDeg - 90) <= 0.25;

  return {
    mu1,
    mu2,
    plateAngleDeg,
    incidentAngleDeg,
    refractionAngleDeg,
    brewsterAngleDeg,
    detectorCurrentMa,
    rp,
    rs,
    reflRefrAngleDeg,
    isAtBrewster,
    isPerpendicular,
  };
}

/**
 * Formats a positive current value into Amrita's 7-segment style XX.XXXX string (e.g. 01.0000, 10.9945).
 */
export function formatSevenSegmentCurrent(value: number): string {
  const fixed = value.toFixed(4);
  const [intPart, decPart] = fixed.split('.');
  return `${intPart.padStart(2, '0')}.${decPart}`;
}

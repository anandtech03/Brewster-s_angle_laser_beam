export type SectionId =
  | 'aim'
  | 'theory'
  | 'pretest'
  | 'procedure'
  | 'simulation'
  | 'posttest'
  | 'references';

export type InstrumentId =
  | 'currentUnit'
  | 'detector'
  | 'materialHolder'
  | 'polariser'
  | 'emitter';

export type ViewMode = 'side' | 'top';

export interface MediumOption {
  id: string;
  name: string;
  mu: number;
}

export interface MaterialOption {
  id: string;
  name: string;
  mu: number;
  color: string;
}

export interface ObservationRow {
  id: string;
  sNo: number;
  angleDeg: number;
  refractionDeg: number;
  currentMa: number;
  rpPercent: number;
  note: string;
}

export interface BrewsterPhysicsResult {
  mu1: number;
  mu2: number;
  plateAngleDeg: number; // -90 to +90
  incidentAngleDeg: number; // |plateAngleDeg|
  refractionAngleDeg: number;
  brewsterAngleDeg: number;
  detectorCurrentMa: number; // Exact Amrita 1 + 10*(1 - exp(-(d^2)/450))
  rp: number;
  rs: number;
  reflRefrAngleDeg: number;
  isAtBrewster: boolean;
  isPerpendicular: boolean;
}

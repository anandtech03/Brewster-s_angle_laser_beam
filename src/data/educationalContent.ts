import { InstrumentId } from '../types/lab';

export interface RackInstrumentInfo {
  id: InstrumentId;
  name: string;
  rackOrder: number;
  benchSlotIndex: number; // left-to-right on table: 0=currentUnit, 1=detector, 2=materialHolder, 3=polariser, 4=emitter
  shortHint: string;
}

// Exact rack order & table drop-zone order from Amrita Virtual Labs simulation
export const RACK_INSTRUMENTS: RackInstrumentInfo[] = [
  {
    id: 'materialHolder',
    name: 'Material Holder',
    rackOrder: 0,
    benchSlotIndex: 2,
    shortHint: 'Center rotary stage holding the dielectric sample plate.',
  },
  {
    id: 'polariser',
    name: 'Polariser',
    rackOrder: 1,
    benchSlotIndex: 3,
    shortHint: 'Passes p-polarized light (electric field in plane of incidence).',
  },
  {
    id: 'detector',
    name: 'Detector',
    rackOrder: 2,
    benchSlotIndex: 1,
    shortHint: 'Photodetector on micrometer stage measuring reflected intensity.',
  },
  {
    id: 'currentUnit',
    name: 'Current Output Unit',
    rackOrder: 3,
    benchSlotIndex: 0,
    shortHint: 'Digital microammeter displaying detector output current.',
  },
  {
    id: 'emitter',
    name: 'Emitter',
    rackOrder: 4,
    benchSlotIndex: 4,
    shortHint: 'Monochromatic laser/light emitter directed toward the polariser.',
  },
];

// Exact 8-step Help (?) tour from Amrita simulation (made clear and actionable)
export const HELP_TOUR_STEPS = [
  'Step 1: Drag each of the 5 instruments from the top rack to its highlighted slot on the optical table (or click any instrument / "Auto-Assemble").',
  'Step 2: Use the "Side View" and "Top View" radio buttons to inspect the optical bench from elevation or bird’s-eye view.',
  'Step 3: Choose the surrounding medium (Air, Helium, Hydrogen, or Carbon Dioxide) using the "Choose Medium" dropdown.',
  'Step 4: Choose the reflecting dielectric material (Topaz µ = 1.607, Crown Glass µ = 1.52, or Flint Glass µ = 1.57) using "Choose Material".',
  'Step 5: Click "SWITCH ON LIGHT" to energize the emitter and illuminate the Current Output Unit display and laser rays.',
  'Step 6: Adjust the "Rotate Glass Plate" slider (-90° to 90°) until the Current Output Unit reaches its minimum (~01.0000). That angle is Brewster’s angle θB!',
  'Step 7: Check "Show Result" to reveal the calculated Brewster’s angle, refractive index µ₂ = µ₁ tan(θB), and 90° ray orthogonality.',
  'Step 8: Click "Reset" anytime to return all instruments to the rack and start a fresh material trial.',
];

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const PRETEST_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question:
      'What happens to unpolarized light when it strikes a transparent dielectric surface at Brewster’s angle?',
    options: [
      'The reflected light becomes completely plane-polarized parallel to the reflecting surface (s-polarized).',
      'The transmitted light is completely extinguished.',
      'The reflected light becomes completely p-polarized.',
      'No refraction occurs at the interface.',
    ],
    correctIndex: 0,
    explanation:
      'At Brewster’s angle, the p-polarized component has zero reflectance (Rp = 0), so only the s-polarized component (parallel to the reflecting surface) is reflected.',
  },
  {
    id: 2,
    question:
      'According to Brewster’s Law, what is the relation between Brewster’s angle (θB) and refractive indices µ₁ (medium) and µ₂ (material)?',
    options: [
      'sin(θB) = µ₂ / µ₁',
      'tan(θB) = µ₂ / µ₁',
      'cos(θB) = µ₁ / µ₂',
      'tan(θB) = µ₁ / µ₂',
    ],
    correctIndex: 1,
    explanation:
      'Brewster’s Law states tan(θB) = µ₂ / µ₁. For Topaz (µ₂ = 1.607) in Air (µ₁ = 1), θB = tan⁻¹(1.607) ≈ 58.11°.',
  },
  {
    id: 3,
    question:
      'When light is incident at Brewster’s angle, what is the angle between the reflected ray and the refracted ray?',
    options: ['0°', '45°', '90°', '180°'],
    correctIndex: 2,
    explanation:
      'At Brewster’s angle, θB + θr = 90°, meaning the reflected and refracted rays are strictly perpendicular (90°) to each other.',
  },
  {
    id: 4,
    question:
      'Why does the detector current reach a sharp minimum at Brewster’s angle when a polariser passes p-polarized light?',
    options: [
      'Total internal reflection traps the beam inside the emitter.',
      'p-polarized reflection coefficient Rp drops to zero because dipoles cannot radiate along their oscillation axis.',
      'The surrounding gas absorbs all wavelengths at 58°.',
      'The refractive index of glass drops to 1.00.',
    ],
    correctIndex: 1,
    explanation:
      'Because the reflected and refracted rays are at 90°, atomic dipoles driven by p-polarized light oscillate along the reflected ray direction and emit zero radiation toward the detector.',
  },
  {
    id: 5,
    question:
      'Snell’s Law for refraction across an interface between refractive indices µ₁ and µ₂ is given by:',
    options: [
      'µ₁ cos θ₁ = µ₂ cos θ₂',
      'µ₁ tan θ₁ = µ₂ tan θ₂',
      'µ₁ sin θ₁ = µ₂ sin θ₂',
      'µ₁ / sin θ₁ = µ₂ / sin θ₂',
    ],
    correctIndex: 2,
    explanation:
      'Snell’s Law relates incidence and refraction angles via µ₁ sin θ₁ = µ₂ sin θ₂.',
  },
];

export const POSTTEST_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question:
      'In the simulation with Topaz (µ₂ = 1.607) in Air (µ₁ = 1.00), at approximately what plate angle did the Current Output Unit reach its minimum reading (01.0000)?',
    options: ['45.0°', '56.7°', '58.1°', '63.5°'],
    correctIndex: 2,
    explanation:
      'Using θB = tan⁻¹(1.607 / 1.00) ≈ 58.11°, the Current Output Unit reads its minimum 01.0000 at 58.1°.',
  },
  {
    id: 2,
    question:
      'Comparing Crown Glass (µ₂ = 1.52) and Topaz (µ₂ = 1.607) in Air, which material has a larger Brewster’s angle?',
    options: [
      'Crown Glass (~56.7°) has a larger Brewster’s angle.',
      'Topaz (~58.1°) has a larger Brewster’s angle.',
      'Both have the exact same Brewster’s angle.',
      'Neither exhibits a Brewster’s angle.',
    ],
    correctIndex: 1,
    explanation:
      'Since θB = tan⁻¹(µ₂ / µ₁) increases with µ₂, Topaz (µ = 1.607, θB ≈ 58.11°) exceeds Crown Glass (µ = 1.52, θB ≈ 56.66°).',
  },
  {
    id: 3,
    question:
      'Why does the Current Output Unit show the same minimum at both +58.1° and −58.1° for Topaz in Air?',
    options: [
      'Because the angle of incidence depends only on the magnitude |θ| relative to the surface normal.',
      'Because the laser shuts off at negative angles.',
      'Because the surrounding medium changes sign.',
      'Because Crown Glass replaces Topaz automatically.',
    ],
    correctIndex: 0,
    explanation:
      'Rotating the plate symmetrically clockwise (+θ) or counter-clockwise (−θ) produces the same magnitude of incidence angle |θ| with respect to the beam.',
  },
  {
    id: 4,
    question:
      'If Flint Glass (µ₂ = 1.57) is placed in Carbon Dioxide (µ₁ = 1.00045), what is the theoretical Brewster’s angle?',
    options: ['54.2°', '56.7°', '57.5°', '61.2°'],
    correctIndex: 2,
    explanation:
      'θB = tan⁻¹(1.57 / 1.00045) ≈ 57.49° ≈ 57.5°.',
  },
  {
    id: 5,
    question:
      'Suppose an experiment yields an observed Brewster’s angle of θB = 56.7° in Air (µ₁ = 1.00). What is the calculated refractive index µ₂?',
    options: ['1.33', '1.52', '1.61', '1.73'],
    correctIndex: 1,
    explanation:
      'Applying µ₂ = µ₁ tan(θB) = 1.00 × tan(56.7°) ≈ 1.522 ≈ 1.52 (Crown Glass).',
  },
];

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  BrewsterPhysicsResult,
  InstrumentId,
  ObservationRow,
  SectionId,
  ViewMode,
} from '../types/lab';
import {
  computeBrewsterPhysics,
  MATERIAL_OPTIONS,
  MEDIUM_OPTIONS,
} from '../physics/brewsterPhysics';
import { QuizQuestion } from '../data/educationalContent';
import {
  pickRandomQuestions,
  POSTTEST_BANK,
  PRETEST_BANK,
} from '../data/questionBank';

interface PlacedMap {
  currentUnit: boolean;
  detector: boolean;
  materialHolder: boolean;
  polariser: boolean;
  emitter: boolean;
}

const INITIAL_PLACED: PlacedMap = {
  currentUnit: false,
  detector: false,
  materialHolder: false,
  polariser: false,
  emitter: false,
};

function getInitialSection(): SectionId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view') || params.get('section');
    if (
      view === 'aim' ||
      view === 'theory' ||
      view === 'pretest' ||
      view === 'procedure' ||
      view === 'simulation' ||
      view === 'sim' ||
      view === 'posttest' ||
      view === 'references'
    ) {
      return view === 'sim' ? 'simulation' : view;
    }
    try {
      if (window.self !== window.top) return 'simulation';
    } catch {
      return 'simulation';
    }
  }
  return 'aim';
}

interface LabContextValue {
  activeSection: SectionId;
  setActiveSection: (s: SectionId) => void;

  // Amrita-aligned simulation state
  placed: PlacedMap;
  allPlaced: boolean;
  placeInstrument: (id: InstrumentId) => void;
  autoAssembleAll: () => void;

  viewMode: ViewMode;
  setViewMode: (v: ViewMode) => void;

  mediumId: string;
  setMediumId: (id: string) => void;
  materialId: string;
  setMaterialId: (id: string) => void;

  lightOn: boolean;
  toggleLight: () => void;

  plateAngle: number;
  setPlateAngle: (deg: number) => void;
  hasRotatedPlate: boolean;
  markPlateRotated: () => void;

  showResult: boolean;
  setShowResult: (val: boolean) => void;

  showLaserRays: boolean;
  setShowLaserRays: (val: boolean) => void;

  resetSimulation: () => void;

  // Measurements & observations
  physics: BrewsterPhysicsResult;
  observations: ObservationRow[];
  recordObservation: () => void;
  deleteObservation: (id: string) => void;
  clearObservations: () => void;

  // Help tour
  helpOpen: boolean;
  setHelpOpen: (v: boolean) => void;
  helpStep: number;
  setHelpStep: (s: number) => void;

  // Simulation Video modal
  videoModalOpen: boolean;
  setVideoModalOpen: (v: boolean) => void;

  // Quiz state (12 random questions drawn from 100-question banks on each refresh)
  pretestQuestions: QuizQuestion[];
  refreshPretestQuestions: () => void;
  pretestAnswers: Record<number, number>;
  setPretestAnswer: (qId: number, optIdx: number) => void;
  pretestSubmitted: boolean;
  setPretestSubmitted: (val: boolean) => void;
  posttestQuestions: QuizQuestion[];
  refreshPosttestQuestions: () => void;
  posttestAnswers: Record<number, number>;
  setPosttestAnswer: (qId: number, optIdx: number) => void;
  posttestSubmitted: boolean;
  setPosttestSubmitted: (val: boolean) => void;
}

const LabContext = createContext<LabContextValue | null>(null);

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeSection, setActiveSection] = useState<SectionId>(getInitialSection);
  const [placed, setPlaced] = useState<PlacedMap>(INITIAL_PLACED);
  const [viewMode, setViewMode] = useState<ViewMode>('side');
  const [mediumId, setMediumId] = useState<string>('air');
  const [materialId, setMaterialId] = useState<string>('topaz');
  const [lightOn, setLightOn] = useState<boolean>(false);
  const [plateAngle, setPlateAngleRaw] = useState<number>(0);
  const [hasRotatedPlate, setHasRotatedPlate] = useState<boolean>(false);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [showLaserRays, setShowLaserRays] = useState<boolean>(true);
  const [observations, setObservations] = useState<ObservationRow[]>([]);

  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [helpStep, setHelpStep] = useState<number>(0);
  const [videoModalOpen, setVideoModalOpen] = useState<boolean>(false);

  const [pretestQuestions, setPretestQuestions] = useState<QuizQuestion[]>(() =>
    pickRandomQuestions(PRETEST_BANK, 12)
  );
  const [pretestAnswers, setPretestAnswers] = useState<Record<number, number>>({});
  const [pretestSubmitted, setPretestSubmitted] = useState(false);
  const [posttestQuestions, setPosttestQuestions] = useState<QuizQuestion[]>(() =>
    pickRandomQuestions(POSTTEST_BANK, 12)
  );
  const [posttestAnswers, setPosttestAnswers] = useState<Record<number, number>>({});
  const [posttestSubmitted, setPosttestSubmitted] = useState(false);

  const refreshPretestQuestions = useCallback(() => {
    setPretestQuestions(pickRandomQuestions(PRETEST_BANK, 12));
    setPretestAnswers({});
    setPretestSubmitted(false);
  }, []);

  const refreshPosttestQuestions = useCallback(() => {
    setPosttestQuestions(pickRandomQuestions(POSTTEST_BANK, 12));
    setPosttestAnswers({});
    setPosttestSubmitted(false);
  }, []);

  const allPlaced = useMemo(
    () =>
      placed.currentUnit &&
      placed.detector &&
      placed.materialHolder &&
      placed.polariser &&
      placed.emitter,
    [placed]
  );

  const selectedMedium = useMemo(
    () => MEDIUM_OPTIONS.find((m) => m.id === mediumId) ?? MEDIUM_OPTIONS[0],
    [mediumId]
  );

  const selectedMaterial = useMemo(
    () => MATERIAL_OPTIONS.find((m) => m.id === materialId) ?? MATERIAL_OPTIONS[0],
    [materialId]
  );

  const physics = useMemo(
    () =>
      computeBrewsterPhysics({
        plateAngleDeg: plateAngle,
        mu1: selectedMedium.mu,
        mu2: selectedMaterial.mu,
      }),
    [plateAngle, selectedMedium.mu, selectedMaterial.mu]
  );

  const placeInstrument = useCallback((id: InstrumentId) => {
    setPlaced((prev) => ({ ...prev, [id]: true }));
  }, []);

  const autoAssembleAll = useCallback(() => {
    setPlaced({
      currentUnit: true,
      detector: true,
      materialHolder: true,
      polariser: true,
      emitter: true,
    });
  }, []);

  const toggleLight = useCallback(() => {
    setLightOn((v) => !v);
  }, []);

  const markPlateRotated = useCallback(() => {
    setHasRotatedPlate(true);
  }, []);

  const setPlateAngle = useCallback((deg: number) => {
    const clamped = Math.max(-90, Math.min(90, Number(deg.toFixed(1))));
    setPlateAngleRaw(clamped);
    setHasRotatedPlate(true);
  }, []);

  const resetSimulation = useCallback(() => {
    setPlaced(INITIAL_PLACED);
    setViewMode('side');
    setMediumId('air');
    setMaterialId('topaz');
    setLightOn(false);
    setPlateAngleRaw(0);
    setHasRotatedPlate(false);
    setShowResult(false);
    setObservations([]);
  }, []);

  const recordObservation = useCallback(() => {
    if (!allPlaced || !lightOn) return;
    setObservations((prev) => {
      const nextRow: ObservationRow = {
        id: `obs-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sNo: prev.length + 1,
        angleDeg: Number(physics.plateAngleDeg.toFixed(1)),
        refractionDeg: Number(physics.refractionAngleDeg.toFixed(2)),
        currentMa: Number(physics.detectorCurrentMa.toFixed(4)),
        rpPercent: Number((physics.rp * 100).toFixed(2)),
        note: physics.isAtBrewster
          ? 'Minimum Current (Brewster’s Angle θB)'
          : `θ₁+θ₂ = ${(physics.incidentAngleDeg + physics.refractionAngleDeg).toFixed(1)}°`,
      };
      return [...prev, nextRow];
    });
  }, [allPlaced, lightOn, physics]);

  const deleteObservation = useCallback((id: string) => {
    setObservations((prev) =>
      prev.filter((r) => r.id !== id).map((r, i) => ({ ...r, sNo: i + 1 }))
    );
  }, []);

  const clearObservations = useCallback(() => {
    setObservations([]);
  }, []);

  const setPretestAnswer = useCallback((qId: number, optIdx: number) => {
    setPretestAnswers((prev) => {
      if (optIdx < 0) {
        const copy = { ...prev };
        delete copy[qId];
        return copy;
      }
      return { ...prev, [qId]: optIdx };
    });
  }, []);

  const setPosttestAnswer = useCallback((qId: number, optIdx: number) => {
    setPosttestAnswers((prev) => {
      if (optIdx < 0) {
        const copy = { ...prev };
        delete copy[qId];
        return copy;
      }
      return { ...prev, [qId]: optIdx };
    });
  }, []);

  return (
    <LabContext.Provider
      value={{
        activeSection,
        setActiveSection,
        placed,
        allPlaced,
        placeInstrument,
        autoAssembleAll,
        viewMode,
        setViewMode,
        mediumId,
        setMediumId,
        materialId,
        setMaterialId,
        lightOn,
        toggleLight,
        plateAngle,
        setPlateAngle,
        hasRotatedPlate,
        markPlateRotated,
        showResult,
        setShowResult,
        showLaserRays,
        setShowLaserRays,
        resetSimulation,
        physics,
        observations,
        recordObservation,
        deleteObservation,
        clearObservations,
        helpOpen,
        setHelpOpen,
        helpStep,
        setHelpStep,
        videoModalOpen,
        setVideoModalOpen,
        pretestQuestions,
        refreshPretestQuestions,
        pretestAnswers,
        setPretestAnswer,
        pretestSubmitted,
        setPretestSubmitted,
        posttestQuestions,
        refreshPosttestQuestions,
        posttestAnswers,
        setPosttestAnswer,
        posttestSubmitted,
        setPosttestSubmitted,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export function useLab(): LabContextValue {
  const ctx = useContext(LabContext);
  if (!ctx) throw new Error('useLab must be used inside LabProvider');
  return ctx;
}

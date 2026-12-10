import React from 'react';
import { LabProvider, useLab } from './context/LabContext';
import { LabLayout } from './components/layout/LabLayout';
import { AimSection } from './components/sections/AimSection';
import { TheorySection } from './components/sections/TheorySection';
import { QuizSection } from './components/sections/QuizSection';
import { ProcedureSection } from './components/sections/ProcedureSection';
import { SimulationSection } from './components/simulation/SimulationSection';
import { ReferencesSection } from './components/sections/ReferencesSection';
import { POSTTEST_BANK, PRETEST_BANK } from './data/questionBank';

const LabContent: React.FC = () => {
  const {
    activeSection,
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
  } = useLab();

  switch (activeSection) {
    case 'aim':
      return <AimSection />;
    case 'theory':
      return <TheorySection />;
    case 'pretest':
      return (
        <QuizSection
          title="Pretest"
          subtitle="Assess your prerequisite understanding of polarization, reflection, and Snell's law before starting the simulation."
          questions={pretestQuestions}
          totalBankSize={PRETEST_BANK.length}
          answers={pretestAnswers}
          onSelectAnswer={setPretestAnswer}
          submitted={pretestSubmitted}
          onSubmit={setPretestSubmitted}
          onNewRandomSet={refreshPretestQuestions}
          nextSection={{ id: 'procedure', label: 'Procedure' }}
        />
      );
    case 'procedure':
      return <ProcedureSection />;
    case 'simulation':
      return <SimulationSection />;
    case 'posttest':
      return (
        <QuizSection
          title="Posttest"
          subtitle="Evaluate your conceptual mastery after performing the Brewster's angle virtual experiment."
          questions={posttestQuestions}
          totalBankSize={POSTTEST_BANK.length}
          answers={posttestAnswers}
          onSelectAnswer={setPosttestAnswer}
          submitted={posttestSubmitted}
          onSubmit={setPosttestSubmitted}
          onNewRandomSet={refreshPosttestQuestions}
          nextSection={{ id: 'references', label: 'References' }}
        />
      );
    case 'references':
      return <ReferencesSection />;
  }
};

export function App() {
  return (
    <LabProvider>
      <LabLayout>
        <LabContent />
      </LabLayout>
    </LabProvider>
  );
}

export default App;

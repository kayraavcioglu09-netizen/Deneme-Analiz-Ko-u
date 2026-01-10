import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { QuestionUpload } from './components/QuestionUpload';
import { Dashboard } from './components/Dashboard';
import { History } from './components/History';
import { LandingPage } from './components/LandingPage';
import { LectureNotes } from './components/LectureNotes';
import { useQuestionStore } from './hooks/useQuestionStore';
import { useFileStore } from './hooks/useFileStore';
import { useTopicStore } from './hooks/useTopicStore'; 
import { AppView, ExamType } from './types';
import { DEFAULT_MODEL } from './constants';

const App: React.FC = () => {
  // Session State replacement: Track which exam type is selected
  const [selectedExam, setSelectedExam] = useState<ExamType | null>(null);
  
  const [currentView, setCurrentView] = useState<AppView>(AppView.Upload);
  const [selectedModel, setSelectedModel] = useState<string>(DEFAULT_MODEL);
  
  const { questions, addQuestion, deleteQuestion } = useQuestionStore();
  const { notes, addNote, deleteNote } = useFileStore();
  // Destructure new trial functions
  const { topicStats, updateTopicStat, trials, addTrial, getTrialsForSubject, targetNet, updateTargetNet, updateTrialDate } = useTopicStore();

  // Filter logic: Only show questions for the selected exam type
  const filteredQuestions = questions.filter(q => q.examType === selectedExam);

  // If no exam is selected, show Landing Page (Giriş Ekranı)
  if (!selectedExam) {
    return <LandingPage onSelect={setSelectedExam} />;
  }

  const renderContent = () => {
    switch (currentView) {
      case AppView.Upload:
        return (
          <QuestionUpload 
            selectedModel={selectedModel}
            examType={selectedExam} // Pass exam type to tag new questions
            onSave={addQuestion}
            onComplete={() => setCurrentView(AppView.Dashboard)}
          />
        );
      case AppView.Dashboard:
        return (
          <Dashboard 
             questions={filteredQuestions} 
             topicStats={topicStats}
             trials={trials}
             targetNet={targetNet}
             onUpdateTarget={updateTargetNet}
             selectedExam={selectedExam}
          />
        );
      case AppView.History:
        return <History questions={filteredQuestions} onDelete={deleteQuestion} />;
      case AppView.Notes:
        return (
          <LectureNotes 
            examType={selectedExam}
            notes={notes}
            topicStats={topicStats} // Pass stats
            trials={trials} // Pass all trials
            onAddNote={addNote}
            onDeleteNote={deleteNote}
            onUpdateTopic={updateTopicStat} // Pass update function
            onAddTrial={addTrial} // Pass creator
            getTrials={getTrialsForSubject} // Pass getter
            onUpdateTrialDate={updateTrialDate} // Pass date updater
          />
        );
      default:
        return <div className="p-10 text-slate-300">Sayfa bulunamadı</div>;
    }
  };

  return (
    <div className="flex h-screen bg-[#0E1117] font-sans text-slate-100 selection:bg-cyan-500 selection:text-white">
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
      />
      
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar showing active exam type */}
        <div className="bg-[#262730] border-b border-slate-700 px-8 py-4 flex justify-between items-center sticky top-0 z-30 shadow-md">
          <div className="flex items-center gap-2">
             <span className="text-slate-400 text-sm font-semibold">Aktif Sınav:</span>
             <span className={`text-xl font-black ${selectedExam === 'TYT' ? 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'text-purple-400 drop-shadow-[0_0_8px_rgba(192,132,252,0.5)]'}`}>
               {selectedExam}
             </span>
          </div>
          <button 
            onClick={() => setSelectedExam(null)} 
            className="text-sm font-medium text-slate-400 hover:text-white hover:underline transition-colors"
          >
            ← Sınav Değiştir
          </button>
        </div>

        {/* 
          Main Content Container
          key={currentView} forces React to unmount and remount this div when the view changes.
          This ensures the 'view-transition' CSS animation plays every time a menu item is clicked.
        */}
        <div key={currentView} className="view-transition h-full">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
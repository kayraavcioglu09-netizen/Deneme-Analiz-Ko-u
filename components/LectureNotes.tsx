import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ExamType, NoteRecord, TopicStat, TrialRecord } from '../types';
import { TopicTrackingTable } from './TopicTrackingTable';

interface LectureNotesProps {
  examType: ExamType;
  notes: NoteRecord[];
  topicStats: TopicStat[];
  trials: TrialRecord[]; // Injected from store
  onAddNote: (note: NoteRecord) => void;
  onDeleteNote: (id: string) => void;
  onUpdateTopic: (trialId: string, examType: string, subject: string, topic: string, data: any) => void;
  onAddTrial: (examType: ExamType, subject: string) => TrialRecord; 
  getTrials: (examType: ExamType, subject: string) => TrialRecord[];
  onUpdateTrialDate: (trialId: string, date: string) => void; // New Prop
}

const SUBJECTS_TYT = ['Türkçe', 'Matematik', 'Sosyal', 'Fizik', 'Kimya', 'Biyoloji'];
const SUBJECTS_AYT = ['AYT Matematik', 'AYT Fizik', 'AYT Kimya', 'AYT Biyoloji'];

export const LectureNotes: React.FC<LectureNotesProps> = ({ 
  examType, 
  notes, 
  topicStats,
  trials, // We use the reactive trials prop instead of getTrials for rendering to ensure updates show immediately
  onAddNote, 
  onDeleteNote,
  onUpdateTopic,
  onAddTrial,
  onUpdateTrialDate
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>(
    examType === 'TYT' ? SUBJECTS_TYT[0] : SUBJECTS_AYT[0]
  );
  
  // Derive relevant trials directly from the props to ensure reactivity
  const currentTrials = useMemo(() => {
    let subjectTrials = trials
      .filter(t => t.examType === examType && t.subject === selectedSubject)
      .sort((a, b) => a.createdAt - b.createdAt);
    
    // Ensure date defaults (in case data is old and we are just rendering)
    return subjectTrials.map(t => ({
        ...t,
        date: t.date || new Date(t.createdAt || Date.now()).toISOString().split('T')[0]
    }));
  }, [trials, examType, selectedSubject]);

  const [activeTrialId, setActiveTrialId] = useState<string>('');

  // Handle initialization of "Deneme 1" if empty, and setting active tab
  useEffect(() => {
    if (currentTrials.length > 0) {
        // If we have trials but no active ID (or active ID doesn't belong to this subject), set first
        const isActiveValid = currentTrials.some(t => t.id === activeTrialId);
        if (!activeTrialId || !isActiveValid) {
            setActiveTrialId(currentTrials[0].id);
        }
    } else {
       // If no trials exist for this subject, create one immediately
       const newTrial = onAddTrial(examType, selectedSubject);
       setActiveTrialId(newTrial.id);
    }
  }, [selectedSubject, examType, currentTrials.length, onAddTrial, activeTrialId]);

  const handleAddNewTrial = () => {
    const newTrial = onAddTrial(examType, selectedSubject);
    setActiveTrialId(newTrial.id); 
  };
  
  // Find the active trial object
  const activeTrial = currentTrials.find(t => t.id === activeTrialId);

  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const subjects = examType === 'TYT' ? SUBJECTS_TYT : SUBJECTS_AYT;

  const filteredNotes = notes.filter(
    n => n.examType === examType && n.subject === selectedSubject
  );

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert("Sadece PDF dosyaları yüklenebilir.");
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      alert("Dosya boyutu çok yüksek! (Maks: 3MB) - Tarayıcı hafızası sınırlıdır.");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const fileData = event.target?.result as string;
      
      const newNote: NoteRecord = {
        id: crypto.randomUUID(),
        examType,
        subject: selectedSubject,
        fileName: file.name,
        fileData,
        uploadDate: new Date().toISOString(),
        size: file.size
      };

      onAddNote(newNote);
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto h-full flex flex-col overflow-y-auto">
      <div className="flex items-center gap-3 mb-8">
        <span className={`px-3 py-1 text-slate-100 rounded-md text-xs font-bold uppercase tracking-wider ${examType === 'TYT' ? 'bg-cyan-600' : 'bg-purple-600'}`}>
          {examType}
        </span>
        <h2 className="text-3xl font-black text-slate-100">
          📚 Ders Notları & Deneme Takibi
        </h2>
      </div>

      {/* Subject Tabs */}
      <div className="flex flex-wrap gap-2 mb-8 bg-[#262730] p-2 rounded-2xl shadow-sm border border-slate-700/50 sticky top-0 z-30">
        {subjects.map(subject => (
          <button
            key={subject}
            onClick={() => setSelectedSubject(subject)}
            className={`px-6 py-3 rounded-xl font-bold transition-all text-sm ${
              selectedSubject === subject
                ? 'bg-slate-700 text-white shadow-lg transform scale-105 border border-slate-600'
                : 'text-slate-400 hover:bg-slate-800'
            }`}
          >
            {subject}
          </button>
        ))}
      </div>

      {/* --- Trial Management Section --- */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
           <h3 className="text-xl font-bold text-slate-300">📋 Deneme Sonuçları</h3>
        </div>
        
        {/* Trial Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {currentTrials.map((trial) => (
            <button
              key={trial.id}
              onClick={() => setActiveTrialId(trial.id)}
              className={`whitespace-nowrap px-5 py-2 rounded-t-xl border-b-2 font-bold transition-colors text-sm ${
                activeTrialId === trial.id
                  ? 'border-indigo-500 text-indigo-400 bg-[#262730]'
                  : 'border-transparent text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              {trial.name}
            </button>
          ))}
          
          <button
            onClick={handleAddNewTrial}
            className="flex items-center gap-1 px-4 py-2 rounded-full bg-emerald-900/30 text-emerald-400 hover:bg-emerald-900/50 transition-colors text-xs font-bold ml-2 shadow-sm border border-emerald-500/20"
          >
            <span>➕</span> Yeni Deneme
          </button>
        </div>

        {/* The Table Component */}
        <div className="bg-[#262730] rounded-b-xl rounded-tr-xl border-t border-indigo-500/20 shadow-sm">
           {activeTrial && (
             <TopicTrackingTable 
               key={activeTrial.id} // Force re-render when switching trials
               examType={examType}
               subject={selectedSubject}
               trial={activeTrial} // Pass full object
               stats={topicStats}
               onUpdate={onUpdateTopic}
               onUpdateTrialDate={onUpdateTrialDate}
             />
           )}
        </div>
      </div>


      {/* --- PDF File Section --- */}
      <div className="bg-[#262730] rounded-2xl shadow-xl border border-slate-700/50 overflow-hidden flex flex-col md:flex-row mb-12">
        <div className="md:w-1/3 bg-[#0E1117] p-8 border-b md:border-b-0 md:border-r border-slate-700/50 flex flex-col items-center justify-center text-center">
          <div className="bg-[#262730] p-6 rounded-full shadow-lg mb-6 border border-slate-700">
             <span className="text-4xl">📂</span>
          </div>
          <h3 className="text-lg font-bold text-slate-200 mb-2">
            PDF Arşivi
          </h3>
          <p className="text-slate-500 text-xs mb-6">
            {selectedSubject} notlarını buraya yükle.
          </p>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="application/pdf" 
            className="hidden" 
          />
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 text-sm ${
              isUploading 
              ? 'bg-slate-700 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            {isUploading ? 'Yükleniyor...' : '☁️ PDF Yükle'}
          </button>
        </div>

        <div className="md:w-2/3 p-6 max-h-[300px] overflow-y-auto">
          {filteredNotes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-700 rounded-xl p-6">
              <p className="text-xs">Henüz dosya yüklenmedi.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredNotes.map(note => (
                <div key={note.id} className="flex items-center p-3 bg-[#0E1117] border border-slate-700 rounded-lg hover:shadow-sm hover:border-indigo-500/30 transition-colors">
                  <span className="text-red-400 text-2xl mr-3">📄</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-200 truncate text-xs" title={note.fileName}>
                      {note.fileName}
                    </h4>
                    <span className="text-[10px] text-slate-500">{formatFileSize(note.size)}</span>
                  </div>
                  <div className="flex gap-1">
                     <a href={note.fileData} download={note.fileName} className="p-2 text-emerald-500 hover:bg-emerald-900/20 rounded">⬇️</a>
                     <button onClick={() => onDeleteNote(note.id)} className="p-2 text-red-500 hover:bg-red-900/20 rounded">✕</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className="h-12"></div>
    </div>
  );
};
export enum Difficulty {
  Easy = 'Kolay',
  Medium = 'Orta',
  Hard = 'Zor',
}

export type ExamType = 'TYT' | 'AYT';

export interface QuestionAnalysis {
  ders: string;
  konu: string;
  zorluk: Difficulty;
  oneri: string;
}

export interface QuestionRecord extends QuestionAnalysis {
  id: string;
  date: string;
  examType: ExamType; // Added field for filtering
  notlar?: string;
  imageUrl?: string;
}

export interface NoteRecord {
  id: string;
  examType: ExamType;
  subject: string;
  fileName: string;
  fileData: string; // Base64 Data URL
  uploadDate: string;
  size: number;
}

// New Interface for Trials
export interface TrialRecord {
  id: string;
  examType: ExamType;
  subject: string;
  name: string; // e.g. "Deneme 1"
  date: string; // Global date for the trial
  createdAt: number;
}

// Updated Interface for Topic Tracking with Trial ID
export interface TopicStat {
  id: string; // Composite ID: examType_subject_trialId_topic
  trialId: string; // New field to link to specific trial
  examType: ExamType;
  subject: string;
  topic: string;
  lastDate: string;
  correct: number;
  incorrect: number;
  empty: number;
  net: number;
}

export enum AppView {
  Upload = 'Upload',
  Dashboard = 'Dashboard',
  History = 'History',
  Notes = 'Notes', // New View
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}
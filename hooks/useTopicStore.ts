import { useState, useEffect, useCallback } from 'react';
import { TopicStat, TrialRecord, ExamType } from '../types';

const TOPIC_STORAGE_KEY = 'topic_tracking_db_v2';
const TRIAL_STORAGE_KEY = 'trials_meta_db_v1';
const GOAL_STORAGE_KEY = 'exam_goal_db_v1';

export const useTopicStore = () => {
  const [topicStats, setTopicStats] = useState<TopicStat[]>([]);
  const [trials, setTrials] = useState<TrialRecord[]>([]);
  const [targetNet, setTargetNet] = useState<number>(0);

  // Load from storage on mount
  useEffect(() => {
    const storedStats = localStorage.getItem(TOPIC_STORAGE_KEY);
    const storedTrials = localStorage.getItem(TRIAL_STORAGE_KEY);
    const storedGoal = localStorage.getItem(GOAL_STORAGE_KEY);

    if (storedStats) {
      try {
        setTopicStats(JSON.parse(storedStats));
      } catch (e) {
        console.error("Failed to parse topic stats", e);
      }
    }

    if (storedTrials) {
      try {
        setTrials(JSON.parse(storedTrials));
      } catch (e) {
        console.error("Failed to parse trials", e);
      }
    }

    if (storedGoal) {
      try {
        setTargetNet(parseFloat(storedGoal));
      } catch (e) {
        console.error("Failed to parse goal", e);
      }
    }
  }, []);

  // Save Stats
  const saveStats = useCallback((newStats: TopicStat[]) => {
    setTopicStats(newStats);
    localStorage.setItem(TOPIC_STORAGE_KEY, JSON.stringify(newStats));
  }, []);

  // Save Trials
  const saveTrials = useCallback((newTrials: TrialRecord[]) => {
    setTrials(newTrials);
    localStorage.setItem(TRIAL_STORAGE_KEY, JSON.stringify(newTrials));
  }, []);

  // Save Goal
  const updateTargetNet = useCallback((net: number) => {
    setTargetNet(net);
    localStorage.setItem(GOAL_STORAGE_KEY, net.toString());
  }, []);

  // --- Trial Management ---
  
  // Helper to ensure date exists on legacy data
  const ensureTrialDate = (trial: any): TrialRecord => {
    if (!trial.date) {
      return { ...trial, date: new Date(trial.createdAt || Date.now()).toISOString().split('T')[0] };
    }
    return trial;
  };

  const getTrialsForSubject = useCallback((examType: ExamType, subject: string) => {
    let subjectTrials = trials
      .filter(t => t.examType === examType && t.subject === subject)
      .map(ensureTrialDate)
      .sort((a, b) => a.createdAt - b.createdAt);
    
    // If no trials exist, create "Deneme 1" automatically
    if (subjectTrials.length === 0) {
      const defaultTrial: TrialRecord = {
        id: crypto.randomUUID(),
        examType,
        subject,
        name: 'Deneme 1',
        date: new Date().toISOString().split('T')[0],
        createdAt: Date.now()
      };
      // We don't save immediately here to avoid side-effects during render, 
      // instead we return it. The UI should handle creation if needed.
      return [defaultTrial];
    }

    return subjectTrials;
  }, [trials]);

  const addTrial = useCallback((examType: ExamType, subject: string) => {
    const existingCount = trials.filter(t => t.examType === examType && t.subject === subject).length;
    const newTrial: TrialRecord = {
      id: crypto.randomUUID(),
      examType,
      subject,
      name: `Deneme ${existingCount + 1}`,
      date: new Date().toISOString().split('T')[0],
      createdAt: Date.now()
    };
    
    const updatedTrials = [...trials, newTrial];
    saveTrials(updatedTrials);
    return newTrial;
  }, [trials, saveTrials]);

  const updateTrialDate = useCallback((trialId: string, newDate: string) => {
    const updatedTrials = trials.map(t => 
      t.id === trialId ? { ...t, date: newDate } : t
    );
    saveTrials(updatedTrials);
    
    // Optional: Also update all existing stats for this trial to match the new date?
    // For now, we only update stats when the user edits the row, but for consistency:
    setTopicStats(prevStats => {
      const updatedStats = prevStats.map(s => 
        s.trialId === trialId ? { ...s, lastDate: newDate } : s
      );
      saveStats(updatedStats);
      return updatedStats;
    });

  }, [trials, saveTrials, saveStats]);

  // --- Stat Management ---
  const updateTopicStat = useCallback((
    trialId: string,
    examType: string,
    subject: string,
    topic: string,
    data: { date: string, correct: number, incorrect: number, empty: number }
  ) => {
    // ID now includes trialId to separate data
    const id = `${examType}_${subject}_${trialId}_${topic}`;
    const net = data.correct - (data.incorrect * 0.25);
    
    const newStat: TopicStat = {
      id,
      trialId,
      examType: examType as any,
      subject,
      topic,
      lastDate: data.date,
      correct: data.correct,
      incorrect: data.incorrect,
      empty: data.empty,
      net: parseFloat(net.toFixed(2))
    };

    setTopicStats(prev => {
      const existingIndex = prev.findIndex(item => item.id === id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = newStat;
        saveStats(updated);
        return updated;
      } else {
        const updated = [...prev, newStat];
        saveStats(updated);
        return updated;
      }
    });
  }, [saveStats]);

  return {
    topicStats,
    trials,
    targetNet,
    updateTargetNet,
    getTrialsForSubject,
    addTrial,
    updateTrialDate,
    updateTopicStat
  };
};
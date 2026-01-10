import { useState, useEffect, useCallback } from 'react';
import { QuestionRecord } from '../types';

const STORAGE_KEY = 'exam_mistakes_db';

export const useQuestionStore = () => {
  const [questions, setQuestions] = useState<QuestionRecord[]>([]);

  // Load from storage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setQuestions(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored questions", e);
        setQuestions([]);
      }
    }
  }, []);

  // Save to storage whenever questions change
  const saveQuestions = useCallback((newQuestions: QuestionRecord[]) => {
    setQuestions(newQuestions);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newQuestions));
  }, []);

  const addQuestion = useCallback((question: QuestionRecord) => {
    saveQuestions([...questions, question]);
  }, [questions, saveQuestions]);

  const deleteQuestion = useCallback((id: string) => {
    const filtered = questions.filter(q => q.id !== id);
    saveQuestions(filtered);
  }, [questions, saveQuestions]);

  return {
    questions,
    addQuestion,
    deleteQuestion
  };
};
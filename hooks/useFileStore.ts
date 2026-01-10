import { useState, useEffect, useCallback } from 'react';
import { NoteRecord } from '../types';

const FILE_STORAGE_KEY = 'lecture_notes_db';

export const useFileStore = () => {
  const [notes, setNotes] = useState<NoteRecord[]>([]);

  // Load from storage on mount
  useEffect(() => {
    const stored = localStorage.getItem(FILE_STORAGE_KEY);
    if (stored) {
      try {
        setNotes(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse stored notes", e);
        setNotes([]);
      }
    }
  }, []);

  // Save to storage
  const saveNotes = useCallback((newNotes: NoteRecord[]) => {
    try {
      setNotes(newNotes);
      localStorage.setItem(FILE_STORAGE_KEY, JSON.stringify(newNotes));
    } catch (e) {
      console.error("Storage quota exceeded", e);
      alert("Depolama alanı doldu! Daha büyük dosyalar yüklenemiyor.");
    }
  }, []);

  const addNote = useCallback((note: NoteRecord) => {
    saveNotes([...notes, note]);
  }, [notes, saveNotes]);

  const deleteNote = useCallback((id: string) => {
    const filtered = notes.filter(n => n.id !== id);
    saveNotes(filtered);
  }, [notes, saveNotes]);

  return {
    notes,
    addNote,
    deleteNote
  };
};
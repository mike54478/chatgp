import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Note, Folder, AppState, NoteColor, FolderColor } from '../types/note';

const STORAGE_KEY = 'notion-notes-app';

const defaultState: AppState = {
  notes: [],
  folders: [],
  activeNoteId: null,
  activeFolderId: null,
  searchQuery: '',
  sidebarOpen: true,
};

// Load state from localStorage
const loadState = (): AppState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...defaultState, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load state:', e);
  }
  return defaultState;
};

// Save state to localStorage
const saveState = (state: AppState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state:', e);
  }
};

export function useStore() {
  const [state, setState] = useState<AppState>(loadState);

  // Auto-save to localStorage on state change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Note operations
  const createNote = useCallback((folderId: string | null = null): Note => {
    const now = new Date().toISOString();
    const newNote: Note = {
      id: uuidv4(),
      title: '',
      content: '',
      folderId,
      createdAt: now,
      updatedAt: now,
      isPinned: false,
      color: 'default',
    };

    setState(prev => ({
      ...prev,
      notes: [newNote, ...prev.notes],
      activeNoteId: newNote.id,
    }));

    return newNote;
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<Pick<Note, 'title' | 'content' | 'folderId' | 'isPinned' | 'color'>>) => {
    setState(prev => ({
      ...prev,
      notes: prev.notes.map(note =>
        note.id === id
          ? { ...note, ...updates, updatedAt: new Date().toISOString() }
          : note
      ),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      notes: prev.notes.filter(note => note.id !== id),
      activeNoteId: prev.activeNoteId === id ? null : prev.activeNoteId,
    }));
  }, []);

  const setActiveNote = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, activeNoteId: id }));
  }, []);

  const togglePinNote = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      notes: prev.notes.map(note =>
        note.id === id ? { ...note, isPinned: !note.isPinned } : note
      ),
    }));
  }, []);

  const setNoteColor = useCallback((id: string, color: NoteColor) => {
    setState(prev => ({
      ...prev,
      notes: prev.notes.map(note =>
        note.id === id ? { ...note, color } : note
      ),
    }));
  }, []);

  // Folder operations
  const createFolder = useCallback((name: string, color: FolderColor = 'sage'): Folder => {
    const newFolder: Folder = {
      id: uuidv4(),
      name,
      color,
      createdAt: new Date().toISOString(),
    };

    setState(prev => ({
      ...prev,
      folders: [...prev.folders, newFolder],
    }));

    return newFolder;
  }, []);

  const updateFolder = useCallback((id: string, updates: Partial<Pick<Folder, 'name' | 'color'>>) => {
    setState(prev => ({
      ...prev,
      folders: prev.folders.map(folder =>
        folder.id === id ? { ...folder, ...updates } : folder
      ),
    }));
  }, []);

  const deleteFolder = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      folders: prev.folders.filter(folder => folder.id !== id),
      notes: prev.notes.map(note =>
        note.folderId === id ? { ...note, folderId: null } : note
      ),
      activeFolderId: prev.activeFolderId === id ? null : prev.activeFolderId,
    }));
  }, []);

  const setActiveFolder = useCallback((id: string | null) => {
    setState(prev => ({ ...prev, activeFolderId: id, activeNoteId: null }));
  }, []);

  // Search
  const setSearchQuery = useCallback((query: string) => {
    setState(prev => ({ ...prev, searchQuery: query }));
  }, []);

  // Sidebar
  const toggleSidebar = useCallback(() => {
    setState(prev => ({ ...prev, sidebarOpen: !prev.sidebarOpen }));
  }, []);

  // Computed values
  const activeNote = state.notes.find(n => n.id === state.activeNoteId) || null;
  const activeFolder = state.folders.find(f => f.id === state.activeFolderId) || null;

  const filteredNotes = state.notes.filter(note => {
    // Filter by folder
    if (state.activeFolderId !== null && note.folderId !== state.activeFolderId) {
      return false;
    }

    // Filter by search query
    if (state.searchQuery) {
      const query = state.searchQuery.toLowerCase();
      return (
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
      );
    }

    return true;
  });

  // Sort: pinned first, then by updatedAt
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return {
    // State
    notes: sortedNotes,
    allNotes: state.notes,
    folders: state.folders,
    activeNote,
    activeFolder,
    searchQuery: state.searchQuery,
    sidebarOpen: state.sidebarOpen,
    activeNoteId: state.activeNoteId,
    activeFolderId: state.activeFolderId,

    // Actions
    createNote,
    updateNote,
    deleteNote,
    setActiveNote,
    togglePinNote,
    setNoteColor,
    createFolder,
    updateFolder,
    deleteFolder,
    setActiveFolder,
    setSearchQuery,
    toggleSidebar,
  };
}

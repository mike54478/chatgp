export interface Note {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
  color: NoteColor;
}

export interface Folder {
  id: string;
  name: string;
  color: FolderColor;
  createdAt: string;
}

export type NoteColor =
  | 'default'
  | 'rose'
  | 'amber'
  | 'lime'
  | 'sky'
  | 'violet';

export type FolderColor =
  | 'sage'
  | 'rose'
  | 'amber'
  | 'sky'
  | 'violet';

export interface AppState {
  notes: Note[];
  folders: Folder[];
  activeNoteId: string | null;
  activeFolderId: string | null;
  searchQuery: string;
  sidebarOpen: boolean;
}

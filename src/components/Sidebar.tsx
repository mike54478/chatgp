import { useState } from 'react';
import type { Note, Folder, NoteColor, FolderColor } from '../types/note';
import { NoteCard } from './NoteCard';
import {
  Plus,
  Search,
  FolderIcon,
  ChevronRight,
  ChevronDown,
  FileText,
  X,
  Sparkles,
  MoreHorizontal,
  Trash2,
} from 'lucide-react';

interface SidebarProps {
  notes: Note[];
  folders: Folder[];
  activeNoteId: string | null;
  activeFolderId: string | null;
  searchQuery: string;
  onCreateNote: () => void;
  onSelectNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
  onTogglePinNote: (id: string) => void;
  onSetNoteColor: (id: string, color: NoteColor) => void;
  onCreateFolder: (name: string, color?: FolderColor) => void;
  onSelectFolder: (id: string | null) => void;
  onDeleteFolder: (id: string) => void;
  onSearch: (query: string) => void;
}

const folderColorOptions: { color: FolderColor; className: string }[] = [
  { color: 'sage', className: 'bg-sage-400' },
  { color: 'rose', className: 'bg-rose-400' },
  { color: 'amber', className: 'bg-amber-400' },
  { color: 'sky', className: 'bg-sky-400' },
  { color: 'violet', className: 'bg-violet-400' },
];

export function Sidebar({
  notes,
  folders,
  activeNoteId,
  activeFolderId,
  searchQuery,
  onCreateNote,
  onSelectNote,
  onDeleteNote,
  onTogglePinNote,
  onSetNoteColor,
  onCreateFolder,
  onSelectFolder,
  onDeleteFolder,
  onSearch,
}: SidebarProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderColor, setNewFolderColor] = useState<FolderColor>('sage');
  const [folderMenuId, setFolderMenuId] = useState<string | null>(null);

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      onCreateFolder(newFolderName.trim(), newFolderColor);
      setNewFolderName('');
      setNewFolderColor('sage');
      setShowNewFolder(false);
    }
  };

  const pinnedNotes = notes.filter((n) => n.isPinned);
  const unpinnedNotes = notes.filter((n) => !n.isPinned);

  return (
    <div className="w-80 h-full bg-warm-50 border-r border-warm-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-warm-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sage-400 to-sage-600 flex items-center justify-center shadow-sm">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-warm-800">Notion</h1>
            <p className="text-xs text-warm-500">Your thoughts, organized</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-400" />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchQuery}
            onChange={(e) => onSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white rounded-xl border border-warm-200 text-sm
              placeholder:text-warm-400 focus:outline-none focus:border-sage-400 focus:ring-2 focus:ring-sage-100
              transition-all duration-150"
          />
          {searchQuery && (
            <button
              onClick={() => onSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-warm-100"
            >
              <X className="w-4 h-4 text-warm-400" />
            </button>
          )}
        </div>
      </div>

      {/* Folders section */}
      <div className="p-3 border-b border-warm-100">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => onSelectFolder(null)}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${activeFolderId === null ? 'bg-sage-100 text-sage-700' : 'text-warm-600 hover:bg-warm-100'}`}
          >
            <FileText size={16} />
            All Notes
          </button>
          <button
            onClick={() => setShowNewFolder(true)}
            className="p-1.5 rounded-lg hover:bg-warm-100 text-warm-500 transition-colors"
            title="New folder"
          >
            <Plus size={16} />
          </button>
        </div>

        {/* New folder input */}
        {showNewFolder && (
          <div className="mb-2 p-2 bg-white rounded-lg border border-warm-200 animate-fade-in">
            <input
              type="text"
              placeholder="Folder name"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()}
              autoFocus
              className="w-full px-2 py-1.5 text-sm bg-warm-50 rounded border border-warm-200 focus:outline-none focus:border-sage-400"
            />
            <div className="flex items-center justify-between mt-2">
              <div className="flex gap-1">
                {folderColorOptions.map((option) => (
                  <button
                    key={option.color}
                    onClick={() => setNewFolderColor(option.color)}
                    className={`w-5 h-5 rounded-full ${option.className} transition-transform hover:scale-110 ${
                      newFolderColor === option.color ? 'ring-2 ring-warm-400 ring-offset-1' : ''
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => setShowNewFolder(false)}
                  className="px-2 py-1 text-xs text-warm-500 hover:bg-warm-100 rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateFolder}
                  className="px-2 py-1 text-xs text-white bg-sage-500 hover:bg-sage-600 rounded"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Folder list */}
        <div className="space-y-1">
          {folders.map((folder) => (
            <div key={folder.id} className="relative group">
              <button
                onClick={() => {
                  toggleFolder(folder.id);
                  onSelectFolder(folder.id);
                }}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm transition-colors
                  ${activeFolderId === folder.id ? 'bg-sage-100 text-sage-700' : 'text-warm-600 hover:bg-warm-100'}`}
              >
                {expandedFolders.has(folder.id) ? (
                  <ChevronDown size={14} className="text-warm-400" />
                ) : (
                  <ChevronRight size={14} className="text-warm-400" />
                )}
                <div className={`w-4 h-4 rounded bg-${folder.color}-400`}>
                  <FolderIcon size={16} className={`text-${folder.color}-600`} />
                </div>
                <span className="truncate flex-1 text-left">{folder.name}</span>
                <span className="text-xs text-warm-400">
                  {notes.filter((n) => n.folderId === folder.id).length}
                </span>
              </button>

              {/* Folder menu button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setFolderMenuId(folderMenuId === folder.id ? null : folder.id);
                }}
                className="absolute right-1 top-1/2 -translate-y-1/2 p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-warm-200 transition-all"
              >
                <MoreHorizontal size={14} className="text-warm-500" />
              </button>

              {/* Folder dropdown menu */}
              {folderMenuId === folder.id && (
                <div className="absolute right-0 top-8 w-32 bg-white rounded-lg shadow-lg border border-warm-200 py-1 z-10">
                  <button
                    onClick={() => {
                      onDeleteFolder(folder.id);
                      setFolderMenuId(null);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Notes list */}
      <div className="flex-1 overflow-y-auto p-3">
        {/* New note button */}
        <button
          onClick={onCreateNote}
          className="w-full mb-3 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-sage-500 to-sage-600
            text-white rounded-xl shadow-sm hover:shadow-md hover:from-sage-600 hover:to-sage-700
            transition-all duration-200 font-medium"
        >
          <Plus size={18} />
          New Note
        </button>

        {notes.length === 0 ? (
          <div className="text-center py-8 animate-fade-in">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warm-100 flex items-center justify-center">
              <FileText className="w-8 h-8 text-warm-400" />
            </div>
            <p className="text-warm-500 text-sm">
              {searchQuery ? 'No notes found' : 'No notes yet'}
            </p>
            <p className="text-warm-400 text-xs mt-1">
              {searchQuery ? 'Try a different search' : 'Create your first note!'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Pinned notes */}
            {pinnedNotes.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xs font-medium text-warm-400 uppercase tracking-wider mb-2 px-1">
                  Pinned
                </h3>
                <div className="space-y-2">
                  {pinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      isActive={activeNoteId === note.id}
                      onClick={() => onSelectNote(note.id)}
                      onDelete={() => onDeleteNote(note.id)}
                      onTogglePin={() => onTogglePinNote(note.id)}
                      onColorChange={(color) => onSetNoteColor(note.id, color)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Other notes */}
            {unpinnedNotes.length > 0 && (
              <div>
                {pinnedNotes.length > 0 && (
                  <h3 className="text-xs font-medium text-warm-400 uppercase tracking-wider mb-2 px-1">
                    Notes
                  </h3>
                )}
                <div className="space-y-2">
                  {unpinnedNotes.map((note) => (
                    <NoteCard
                      key={note.id}
                      note={note}
                      isActive={activeNoteId === note.id}
                      onClick={() => onSelectNote(note.id)}
                      onDelete={() => onDeleteNote(note.id)}
                      onTogglePin={() => onTogglePinNote(note.id)}
                      onColorChange={(color) => onSetNoteColor(note.id, color)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-3 border-t border-warm-100 bg-warm-50/80">
        <p className="text-xs text-warm-400 text-center">
          {notes.length} {notes.length === 1 ? 'note' : 'notes'} saved locally
        </p>
      </div>
    </div>
  );
}

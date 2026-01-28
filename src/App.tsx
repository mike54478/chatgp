import { useCallback, useEffect } from 'react';
import { useStore } from './store/useStore';
import { Sidebar } from './components/Sidebar';
import { Editor } from './components/Editor';
import { Menu, X } from 'lucide-react';

function App() {
  const {
    notes,
    folders,
    activeNote,
    activeNoteId,
    activeFolderId,
    searchQuery,
    sidebarOpen,
    createNote,
    updateNote,
    deleteNote,
    setActiveNote,
    togglePinNote,
    setNoteColor,
    createFolder,
    setActiveFolder,
    deleteFolder,
    setSearchQuery,
    toggleSidebar,
  } = useStore();

  // Handle note content updates with debouncing
  const handleContentUpdate = useCallback(
    (content: string) => {
      if (activeNoteId) {
        updateNote(activeNoteId, { content });
      }
    },
    [activeNoteId, updateNote]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + N: New note
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        createNote(activeFolderId);
      }

      // Cmd/Ctrl + K: Toggle search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[placeholder="Search notes..."]') as HTMLInputElement;
        searchInput?.focus();
      }

      // Cmd/Ctrl + \\: Toggle sidebar
      if ((e.metaKey || e.ctrlKey) && e.key === '\\') {
        e.preventDefault();
        toggleSidebar();
      }

      // Escape: Clear search or close note
      if (e.key === 'Escape') {
        if (searchQuery) {
          setSearchQuery('');
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [createNote, activeFolderId, toggleSidebar, searchQuery, setSearchQuery]);

  return (
    <div className="h-screen flex bg-warm-50 overflow-hidden">
      {/* Mobile menu button */}
      <button
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 p-2 bg-white rounded-xl shadow-md border border-warm-200 lg:hidden"
      >
        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed lg:relative z-40 h-full transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:hidden'
        }`}
      >
        <Sidebar
          notes={notes}
          folders={folders}
          activeNoteId={activeNoteId}
          activeFolderId={activeFolderId}
          searchQuery={searchQuery}
          onCreateNote={() => createNote(activeFolderId)}
          onSelectNote={setActiveNote}
          onDeleteNote={deleteNote}
          onTogglePinNote={togglePinNote}
          onSetNoteColor={setNoteColor}
          onCreateFolder={createFolder}
          onSelectFolder={setActiveFolder}
          onDeleteFolder={deleteFolder}
          onSearch={setSearchQuery}
        />
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-30 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Note header */}
        {activeNote && (
          <div className="bg-white border-b border-warm-100 px-6 py-4">
            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
              placeholder="Untitled"
              className="w-full text-2xl font-semibold text-warm-800 bg-transparent border-none outline-none placeholder:text-warm-300"
            />
            <p className="text-sm text-warm-400 mt-1">
              Last edited {new Date(activeNote.updatedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          </div>
        )}

        {/* Editor */}
        <Editor note={activeNote} onUpdate={handleContentUpdate} />
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="fixed bottom-4 right-4 hidden lg:flex items-center gap-4 text-xs text-warm-400">
        <span>
          <kbd className="px-1.5 py-0.5 bg-warm-100 rounded text-warm-500">Cmd+N</kbd> New
        </span>
        <span>
          <kbd className="px-1.5 py-0.5 bg-warm-100 rounded text-warm-500">Cmd+K</kbd> Search
        </span>
      </div>
    </div>
  );
}

export default App;

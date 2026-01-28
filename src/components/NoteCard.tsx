import type { Note, NoteColor } from '../types/note';
import { getRelativeTime, extractTitle, getPreviewText, noteColors } from '../utils/helpers';
import { Pin, Trash2, MoreHorizontal, Palette } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface NoteCardProps {
  note: Note;
  isActive: boolean;
  onClick: () => void;
  onDelete: () => void;
  onTogglePin: () => void;
  onColorChange: (color: NoteColor) => void;
}

const colorOptions: { color: NoteColor; label: string; className: string }[] = [
  { color: 'default', label: 'Default', className: 'bg-white border-2 border-warm-300' },
  { color: 'rose', label: 'Rose', className: 'bg-rose-200' },
  { color: 'amber', label: 'Amber', className: 'bg-amber-200' },
  { color: 'lime', label: 'Lime', className: 'bg-lime-200' },
  { color: 'sky', label: 'Sky', className: 'bg-sky-200' },
  { color: 'violet', label: 'Violet', className: 'bg-violet-200' },
];

export function NoteCard({
  note,
  isActive,
  onClick,
  onDelete,
  onTogglePin,
  onColorChange,
}: NoteCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const title = note.title || extractTitle(note.content);
  const preview = getPreviewText(note.content);
  const colors = noteColors[note.color];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
        setShowColorPicker(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div
      onClick={onClick}
      className={`group relative p-4 rounded-xl cursor-pointer transition-all duration-200 animate-fade-in
        ${colors.bg} ${colors.hover} border-2
        ${isActive ? 'border-sage-400 shadow-md' : `${colors.border} hover:border-sage-300`}
        ${note.isPinned ? 'ring-2 ring-amber-200 ring-offset-2' : ''}
      `}
    >
      {/* Pin indicator */}
      {note.isPinned && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center shadow-sm">
          <Pin size={12} className="text-white" />
        </div>
      )}

      {/* Content */}
      <div className="pr-8">
        <h3 className="font-medium text-warm-800 mb-1 line-clamp-1">
          {title}
        </h3>
        <p className="text-sm text-warm-500 line-clamp-2 mb-2">
          {preview}
        </p>
        <span className="text-xs text-warm-400">
          {getRelativeTime(note.updatedAt)}
        </span>
      </div>

      {/* Menu button */}
      <div className="absolute top-3 right-3" ref={menuRef}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(!showMenu);
            setShowColorPicker(false);
          }}
          className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-warm-200 transition-all duration-150"
        >
          <MoreHorizontal size={16} className="text-warm-500" />
        </button>

        {/* Dropdown menu */}
        {showMenu && (
          <div className="absolute right-0 top-8 w-40 bg-white rounded-xl shadow-lg border border-warm-200 py-1 z-20">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onTogglePin();
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-warm-700 hover:bg-warm-50"
            >
              <Pin size={14} />
              {note.isPinned ? 'Unpin' : 'Pin to top'}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowColorPicker(!showColorPicker);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-warm-700 hover:bg-warm-50"
            >
              <Palette size={14} />
              Change color
            </button>
            <hr className="my-1 border-warm-100" />
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
                setShowMenu(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        )}

        {/* Color picker */}
        {showColorPicker && (
          <div className="absolute right-0 top-8 w-48 bg-white rounded-xl shadow-lg border border-warm-200 p-3 z-20">
            <p className="text-xs font-medium text-warm-500 mb-2">Note color</p>
            <div className="grid grid-cols-6 gap-2">
              {colorOptions.map((option) => (
                <button
                  key={option.color}
                  onClick={(e) => {
                    e.stopPropagation();
                    onColorChange(option.color);
                    setShowColorPicker(false);
                    setShowMenu(false);
                  }}
                  className={`w-6 h-6 rounded-full ${option.className} transition-transform hover:scale-110 ${
                    note.color === option.color ? 'ring-2 ring-sage-500 ring-offset-2' : ''
                  }`}
                  title={option.label}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

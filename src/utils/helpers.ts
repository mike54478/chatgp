import { formatDistanceToNow, format, isToday, isYesterday, isThisWeek } from 'date-fns';

export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);

  if (isToday(date)) {
    return format(date, 'h:mm a');
  }

  if (isYesterday(date)) {
    return 'Yesterday';
  }

  if (isThisWeek(date)) {
    return format(date, 'EEEE');
  }

  return formatDistanceToNow(date, { addSuffix: true });
}

export function extractTitle(content: string): string {
  // Try to extract first line as title
  const firstLine = content.split('\n')[0];

  // Remove HTML tags and get plain text
  const plainText = firstLine.replace(/<[^>]*>/g, '').trim();

  if (plainText.length > 0) {
    return plainText.length > 50 ? plainText.substring(0, 50) + '...' : plainText;
  }

  return 'Untitled Note';
}

export function getPreviewText(content: string, maxLength: number = 100): string {
  // Remove HTML tags
  const plainText = content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

  if (plainText.length > maxLength) {
    return plainText.substring(0, maxLength) + '...';
  }

  return plainText || 'No content';
}

export const noteColors = {
  default: {
    bg: 'bg-white',
    border: 'border-warm-200',
    hover: 'hover:bg-warm-50',
  },
  rose: {
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    hover: 'hover:bg-rose-100',
  },
  amber: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    hover: 'hover:bg-amber-100',
  },
  lime: {
    bg: 'bg-lime-50',
    border: 'border-lime-200',
    hover: 'hover:bg-lime-100',
  },
  sky: {
    bg: 'bg-sky-50',
    border: 'border-sky-200',
    hover: 'hover:bg-sky-100',
  },
  violet: {
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    hover: 'hover:bg-violet-100',
  },
};

export const folderColors = {
  sage: 'text-sage-600 bg-sage-100',
  rose: 'text-rose-600 bg-rose-100',
  amber: 'text-amber-600 bg-amber-100',
  sky: 'text-sky-600 bg-sky-100',
  violet: 'text-violet-600 bg-violet-100',
};

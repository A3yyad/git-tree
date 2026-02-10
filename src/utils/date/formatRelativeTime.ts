import { formatDistanceToNow, format, isToday, isYesterday, differenceInDays } from 'date-fns';

/**
 * Format a date string to a human-readable relative time.
 * Examples: "2 hours ago", "yesterday", "Mar 5"
 */
export function formatRelativeTime(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }

  return formatDistanceToNow(date, { addSuffix: true });
}

/**
 * Format a date for display with smart relative formatting.
 * - Today: "Today at 3:45 PM"
 * - Yesterday: "Yesterday at 3:45 PM"
 * - This week: "Monday at 3:45 PM"
 * - Older: "Mar 5, 2026"
 */
export function formatSmartDate(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  
  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }

  if (isToday(date)) {
    return `Today at ${format(date, 'h:mm a')}`;
  }

  if (isYesterday(date)) {
    return `Yesterday at ${format(date, 'h:mm a')}`;
  }

  const daysDiff = differenceInDays(new Date(), date);
  
  if (daysDiff < 7) {
    return format(date, "EEEE 'at' h:mm a");
  }

  return format(date, 'MMM d, yyyy');
}

/**
 * Format a due date with urgency indication.
 * Returns object with formatted string and urgency level.
 */
export function formatDueDate(dateStr: string | Date | null): {
  text: string;
  urgency: 'overdue' | 'urgent' | 'soon' | 'normal' | 'none';
} {
  if (!dateStr) {
    return { text: 'No due date', urgency: 'none' };
  }

  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  
  if (isNaN(date.getTime())) {
    return { text: 'Invalid date', urgency: 'none' };
  }

  const now = new Date();
  const daysDiff = differenceInDays(date, now);

  if (daysDiff < 0) {
    return {
      text: `Overdue by ${Math.abs(daysDiff)} day${Math.abs(daysDiff) !== 1 ? 's' : ''}`,
      urgency: 'overdue',
    };
  }

  if (daysDiff === 0) {
    return { text: 'Due today', urgency: 'urgent' };
  }

  if (daysDiff === 1) {
    return { text: 'Due tomorrow', urgency: 'urgent' };
  }

  if (daysDiff <= 7) {
    return { text: `Due in ${daysDiff} days`, urgency: 'soon' };
  }

  return { text: format(date, 'MMM d, yyyy'), urgency: 'normal' };
}

/**
 * Check if a date is overdue.
 */
export function isOverdue(dateStr: string | Date | null): boolean {
  if (!dateStr) return false;
  
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  return date < new Date();
}

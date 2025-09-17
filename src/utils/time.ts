import {format, isBefore, parseISO, subSeconds} from 'date-fns';

export function calculateLeaveTime(
  arrivalTimeIso: string,
  etaSeconds: number,
  bufferMinutes: number,
): Date {
  const arrival = parseISO(arrivalTimeIso);
  const secondsToSubtract = Math.max(0, etaSeconds + bufferMinutes * 60);
  return subSeconds(arrival, secondsToSubtract);
}

export function isLeaveTimePassed(leaveTime: Date): boolean {
  return isBefore(leaveTime, new Date());
}

export function formatClockTime(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'h:mm a');
}

export function formatDuration(seconds: number): string {
  const minutesTotal = Math.max(1, Math.round(seconds / 60));
  const hours = Math.floor(minutesTotal / 60);
  const minutes = minutesTotal % 60;
  if (hours <= 0) {
    return `${minutes} min`;
  }
  return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
}

import { LiveClass } from './types';

export type ClassStatus = 'live' | 'upcoming' | 'completed';
export const classStatus = (c: LiveClass, now = Date.now()): ClassStatus => {
  const start = new Date(c.start).getTime();
  const end = start + c.durationMin * 60_000;
  if (now >= start && now <= end) return 'live';
  return now < start ? 'upcoming' : 'completed';
};

export type Course = {
  id: string;
  title: string;
  subject: string;
  instructor: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  lessons: number;
  durationHours: number;
  rating: number;
  price: number;
  color: string;
  /** Cover photo URL (optional; the card colour is shown without one). */
  image?: string;
  published?: boolean;
  syllabus: string[];
};

export type Batch = {
  id: string;
  courseId: string;
  name: string;
  startDate: string; // ISO
  endDate: string;
  schedule: string;
  timing: string;
  seats: number;
  enrolled: number;
  mode: 'Online' | 'Offline' | 'Hybrid';
  fee: number;
  image?: string;
};

export type DocumentItem = {
  id: string;
  title: string;
  type: 'Notes' | 'E-Book' | 'Question Bank' | 'Test Series' | 'Solutions';
  subject: string;
  pages: number;
  price: number;
  sizeMb: number;
  author: string;
  description: string;
  url: string;
  image?: string;
};

export type LiveClass = {
  id: string;
  batchId: string;
  title: string;
  instructor: string;
  start: string; // ISO
  durationMin: number;
  meetingUrl: string;
  platform: 'Zoom' | 'Google Meet' | 'In-App';
  recordingId?: string;
};

export type Recording = {
  id: string;
  courseId: string;
  batchId?: string;
  title: string;
  instructor: string;
  recordedOn: string;
  durationMin: number;
  /** External video link (YouTube or any URL). */
  videoUrl?: string;
  /** A video uploaded to Google Cloud Storage (signed playback link; coming later). */
  videoId?: string;
  chapter: string;
};

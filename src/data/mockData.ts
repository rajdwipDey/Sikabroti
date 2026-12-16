import { Batch, Course, DocumentItem, LiveClass, Recording } from './types';

// Dates are generated relative to "now" so the demo always has live, upcoming and past classes.
const at = (dayOffset: number, hour: number, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};
const minutesFromNow = (m: number) => new Date(Date.now() + m * 60_000).toISOString();

// Short public sample clips that play on iOS, Android and web (dummy lecture videos).
const SAMPLE_VIDEOS = [
  'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/720/Big_Buck_Bunny_720_10s_1MB.mp4',
  'https://test-videos.co.uk/vids/jellyfish/mp4/h264/720/Jellyfish_720_10s_1MB.mp4',
  'https://test-videos.co.uk/vids/sintel/mp4/h264/720/Sintel_720_10s_1MB.mp4',
  'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  'https://filesamples.com/samples/video/mp4/sample_640x360.mp4',
];

// Dummy cover photos (Unsplash).
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=800&q=70&fm=jpg&fit=crop`;
const SAMPLE_PDF = 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

export const courses: Course[] = [
  {
    id: 'c1',
    title: 'Complete Mathematics for Class 12',
    subject: 'Mathematics',
    instructor: 'Dr. Ananya Sharma',
    level: 'Intermediate',
    description:
      'Calculus, algebra, vectors and probability covered from fundamentals to board-exam level, with weekly practice tests.',
    lessons: 64,
    durationHours: 80,
    rating: 4.8,
    price: 4999,
    color: '#063c72',
    image: photo('1635070041078-e363dbe005cb'),
    syllabus: ['Relations & Functions', 'Matrices & Determinants', 'Continuity & Differentiability', 'Integrals', 'Vectors & 3D Geometry', 'Probability'],
  },
  {
    id: 'c2',
    title: 'Physics: Mechanics to Modern Physics',
    subject: 'Physics',
    instructor: 'Prof. Rohan Mehta',
    level: 'Advanced',
    description: 'Concept-first physics with derivations, numericals and lab demonstrations recorded in HD.',
    lessons: 72,
    durationHours: 96,
    rating: 4.7,
    price: 5999,
    color: '#004540',
    image: photo('1636466497217-26a8cbeaf0aa'),
    syllabus: ['Kinematics', 'Laws of Motion', 'Work, Energy & Power', 'Electrostatics', 'Optics', 'Modern Physics'],
  },
  {
    id: 'c3',
    title: 'Organic Chemistry Made Easy',
    subject: 'Chemistry',
    instructor: 'Ms. Priya Nair',
    level: 'Beginner',
    description: 'Reaction mechanisms, named reactions and IUPAC nomenclature explained with visual shortcuts.',
    lessons: 40,
    durationHours: 45,
    rating: 4.6,
    price: 2999,
    color: '#58668d',
    image: photo('1532094349884-543bc11b234d'),
    syllabus: ['IUPAC Nomenclature', 'GOC', 'Hydrocarbons', 'Alcohols & Phenols', 'Aldehydes & Ketones', 'Amines'],
  },
  {
    id: 'c4',
    title: 'Spoken English & Communication',
    subject: 'English',
    instructor: 'Mr. David Fernandes',
    level: 'Beginner',
    description: 'Build fluency, grammar and confidence through live speaking sessions and recorded drills.',
    lessons: 30,
    durationHours: 25,
    rating: 4.9,
    price: 0,
    color: '#8c3c45',
    image: photo('1546410531-bb4caa6b424d'),
    syllabus: ['Grammar Essentials', 'Pronunciation', 'Vocabulary Building', 'Public Speaking', 'Interview Skills'],
  },
];

export const batches: Batch[] = [
  { id: 'b1', courseId: 'c1', name: 'Maths Morning Batch – A1', startDate: at(-20, 0), endDate: at(120, 0), schedule: 'Mon, Wed, Fri', timing: '7:00 AM – 8:30 AM', seats: 60, enrolled: 52, mode: 'Online', fee: 4999, image: photo('1509062522246-3755977927d7') },
  { id: 'b2', courseId: 'c1', name: 'Maths Weekend Batch – W1', startDate: at(10, 0), endDate: at(150, 0), schedule: 'Sat, Sun', timing: '10:00 AM – 1:00 PM', seats: 40, enrolled: 18, mode: 'Hybrid', fee: 5499, image: photo('1434030216411-0b793f4b4173') },
  { id: 'b3', courseId: 'c2', name: 'Physics JEE Crash – P1', startDate: at(-5, 0), endDate: at(60, 0), schedule: 'Daily', timing: '6:00 PM – 7:30 PM', seats: 80, enrolled: 80, mode: 'Online', fee: 5999, image: photo('1513258496099-48168024aec0') },
  { id: 'b4', courseId: 'c3', name: 'Chemistry Evening – C1', startDate: at(3, 0), endDate: at(90, 0), schedule: 'Tue, Thu', timing: '5:00 PM – 6:30 PM', seats: 50, enrolled: 21, mode: 'Online', fee: 2999, image: photo('1554475901-4538ddfbccc2') },
  { id: 'b5', courseId: 'c4', name: 'English Speaking Club – E1', startDate: at(-30, 0), endDate: at(30, 0), schedule: 'Mon – Fri', timing: '8:00 PM – 9:00 PM', seats: 100, enrolled: 67, mode: 'Online', fee: 0, image: photo('1596495578065-6e0763fa1178') },
];

export const documents: DocumentItem[] = [
  { id: 'd1', title: 'Calculus Formula Handbook', type: 'Notes', subject: 'Mathematics', pages: 48, price: 199, sizeMb: 3.2, author: 'Dr. Ananya Sharma', description: 'Every formula, identity and shortcut for differentiation and integration on one page per topic.', url: SAMPLE_PDF, image: photo('1456513080510-7bf3a84b82f8') },
  { id: 'd2', title: 'Physics Previous Year Questions (10 yrs)', type: 'Question Bank', subject: 'Physics', pages: 320, price: 499, sizeMb: 12.5, author: 'Prof. Rohan Mehta', description: 'Chapter-wise PYQs with detailed step-by-step solutions.', url: SAMPLE_PDF, image: photo('1497633762265-9d179a990aa6') },
  { id: 'd3', title: 'Organic Reactions Chart', type: 'Notes', subject: 'Chemistry', pages: 12, price: 0, sizeMb: 1.1, author: 'Ms. Priya Nair', description: 'A free colour-coded chart of all named reactions in the syllabus.', url: SAMPLE_PDF, image: photo('1603126857599-f6e157fa2fe6') },
  { id: 'd4', title: 'Full Mock Test Series (15 Tests)', type: 'Test Series', subject: 'Mathematics', pages: 210, price: 799, sizeMb: 8.4, author: 'Shikshabrat Team', description: '15 full-length mock tests with OMR sheets and answer keys.', url: SAMPLE_PDF, image: photo('1588072432836-e10032774350') },
  { id: 'd5', title: 'English Grammar E-Book', type: 'E-Book', subject: 'English', pages: 180, price: 299, sizeMb: 5.6, author: 'Mr. David Fernandes', description: 'Grammar rules with 1000+ practice exercises.', url: SAMPLE_PDF, image: photo('1503676260728-1c00da094a0b') },
  { id: 'd6', title: 'NCERT Exemplar Solutions – Physics', type: 'Solutions', subject: 'Physics', pages: 260, price: 349, sizeMb: 9.8, author: 'Prof. Rohan Mehta', description: 'Fully worked solutions for every exemplar problem.', url: SAMPLE_PDF, image: photo('1501504905252-473c47e087f8') },
];

export const liveClasses: LiveClass[] = [
  { id: 'l1', batchId: 'b5', title: 'Fluency Drill: Describing Your Day', instructor: 'Mr. David Fernandes', start: minutesFromNow(-15), durationMin: 60, meetingUrl: 'https://meet.google.com/', platform: 'Google Meet' },
  { id: 'l2', batchId: 'b1', title: 'Definite Integrals – Properties', instructor: 'Dr. Ananya Sharma', start: minutesFromNow(90), durationMin: 90, meetingUrl: 'https://zoom.us/', platform: 'Zoom' },
  { id: 'l3', batchId: 'b3', title: 'Electrostatics: Gauss Law', instructor: 'Prof. Rohan Mehta', start: at(1, 18), durationMin: 90, meetingUrl: 'https://zoom.us/', platform: 'Zoom' },
  { id: 'l4', batchId: 'b4', title: 'GOC – Inductive & Resonance Effects', instructor: 'Ms. Priya Nair', start: at(3, 17), durationMin: 90, meetingUrl: 'https://meet.google.com/', platform: 'Google Meet' },
  { id: 'l5', batchId: 'b1', title: 'Indefinite Integrals – Substitution', instructor: 'Dr. Ananya Sharma', start: at(-2, 7), durationMin: 90, meetingUrl: 'https://zoom.us/', platform: 'Zoom', recordingId: 'r1' },
  { id: 'l6', batchId: 'b3', title: 'Laws of Motion – Friction', instructor: 'Prof. Rohan Mehta', start: at(-1, 18), durationMin: 90, meetingUrl: 'https://zoom.us/', platform: 'Zoom', recordingId: 'r3' },
];

export const recordings: Recording[] = [
  { id: 'r1', courseId: 'c1', batchId: 'b1', title: 'Indefinite Integrals – Substitution', instructor: 'Dr. Ananya Sharma', recordedOn: at(-2, 7), durationMin: 10, videoUrl: SAMPLE_VIDEOS[0], chapter: 'Integrals' },
  { id: 'r2', courseId: 'c1', batchId: 'b1', title: 'Limits & Continuity Recap', instructor: 'Dr. Ananya Sharma', recordedOn: at(-6, 7), durationMin: 11, videoUrl: SAMPLE_VIDEOS[1], chapter: 'Continuity & Differentiability' },
  { id: 'r3', courseId: 'c2', batchId: 'b3', title: 'Laws of Motion – Friction', instructor: 'Prof. Rohan Mehta', recordedOn: at(-1, 18), durationMin: 1, videoUrl: SAMPLE_VIDEOS[2], chapter: 'Laws of Motion' },
  { id: 'r4', courseId: 'c2', batchId: 'b3', title: 'Projectile Motion Deep Dive', instructor: 'Prof. Rohan Mehta', recordedOn: at(-4, 18), durationMin: 15, videoUrl: SAMPLE_VIDEOS[3], chapter: 'Kinematics' },
  { id: 'r5', courseId: 'c3', title: 'IUPAC Naming Shortcuts', instructor: 'Ms. Priya Nair', recordedOn: at(-9, 17), durationMin: 12, videoUrl: SAMPLE_VIDEOS[4], chapter: 'IUPAC Nomenclature' },
  { id: 'r6', courseId: 'c4', batchId: 'b5', title: 'Pronunciation Practice – Vowels', instructor: 'Mr. David Fernandes', recordedOn: at(-3, 20), durationMin: 10, videoUrl: SAMPLE_VIDEOS[0], chapter: 'Pronunciation' },
];

export const getCourse = (id: string) => courses.find((c) => c.id === id);
export const getBatch = (id: string) => batches.find((b) => b.id === id);
export const getRecording = (id: string) => recordings.find((r) => r.id === id);

export type ClassStatus = 'live' | 'upcoming' | 'completed';
export const classStatus = (c: LiveClass, now = Date.now()): ClassStatus => {
  const start = new Date(c.start).getTime();
  const end = start + c.durationMin * 60_000;
  if (now >= start && now <= end) return 'live';
  return now < start ? 'upcoming' : 'completed';
};

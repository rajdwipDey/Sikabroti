/**
 * Bengali versions of the demo content in `data/mockData.ts` (course titles, teachers,
 * batches, classes, notes...). Keyed by the English text; anything missing is shown
 * in English. When real content comes from a server, it should carry its own Bengali.
 */
export const bnContent: Record<string, string> = {
  // Subjects, levels, modes, document types
  Mathematics: 'গণিত',
  Physics: 'পদার্থবিদ্যা',
  Chemistry: 'রসায়ন',
  English: 'ইংরেজি',
  Beginner: 'প্রাথমিক',
  Intermediate: 'মধ্যম',
  Advanced: 'উচ্চতর',
  Online: 'অনলাইন',
  Offline: 'অফলাইন',
  Hybrid: 'হাইব্রিড',
  Notes: 'নোটস',
  'E-Book': 'ই-বুক',
  'Question Bank': 'প্রশ্ন ব্যাংক',
  'Test Series': 'টেস্ট সিরিজ',
  Solutions: 'সমাধান',

  // Teachers
  'Dr. Ananya Sharma': 'ড. অনন্যা শর্মা',
  'Prof. Rohan Mehta': 'অধ্যাপক রোহন মেহতা',
  'Ms. Priya Nair': 'প্রিয়া নায়ার',
  'Mr. David Fernandes': 'ডেভিড ফার্নান্ডেজ',
  'Shikshabrat Team': 'শিক্ষাব্রতী শিক্ষক দল',

  // Courses
  'Complete Mathematics for Class 12': 'দ্বাদশ শ্রেণির সম্পূর্ণ গণিত',
  'Physics: Mechanics to Modern Physics': 'পদার্থবিদ্যা: বলবিদ্যা থেকে আধুনিক পদার্থবিদ্যা',
  'Organic Chemistry Made Easy': 'সহজে জৈব রসায়ন',
  'Spoken English & Communication': 'স্পোকেন ইংলিশ ও কমিউনিকেশন',
  'Calculus, algebra, vectors and probability covered from fundamentals to board-exam level, with weekly practice tests.':
    'ক্যালকুলাস, বীজগণিত, ভেক্টর ও সম্ভাবনা — মূল ধারণা থেকে বোর্ড পরীক্ষার স্তর পর্যন্ত, সাপ্তাহিক অনুশীলন পরীক্ষাসহ।',
  'Concept-first physics with derivations, numericals and lab demonstrations recorded in HD.':
    'ধারণাভিত্তিক পদার্থবিদ্যা — প্রমাণ, অঙ্ক এবং HD-তে রেকর্ড করা ল্যাব ডেমোনস্ট্রেশনসহ।',
  'Reaction mechanisms, named reactions and IUPAC nomenclature explained with visual shortcuts.':
    'বিক্রিয়ার কৌশল, নামযুক্ত বিক্রিয়া ও IUPAC নামকরণ — সহজ ছবি ও শর্টকাটে বোঝানো।',
  'Build fluency, grammar and confidence through live speaking sessions and recorded drills.':
    'লাইভ স্পিকিং সেশন ও রেকর্ড করা অনুশীলনে সাবলীলতা, ব্যাকরণ ও আত্মবিশ্বাস গড়ে তুলুন।',

  // Syllabus & chapters
  'Relations & Functions': 'সম্পর্ক ও অপেক্ষক',
  'Matrices & Determinants': 'ম্যাট্রিক্স ও নির্ণায়ক',
  'Continuity & Differentiability': 'সন্ততা ও অবকলনযোগ্যতা',
  Integrals: 'সমাকলন',
  'Vectors & 3D Geometry': 'ভেক্টর ও ত্রিমাত্রিক জ্যামিতি',
  Probability: 'সম্ভাবনা',
  Kinematics: 'গতিবিদ্যা',
  'Laws of Motion': 'গতির সূত্র',
  'Work, Energy & Power': 'কার্য, শক্তি ও ক্ষমতা',
  Electrostatics: 'স্থির তড়িৎ',
  Optics: 'আলোকবিদ্যা',
  'Modern Physics': 'আধুনিক পদার্থবিদ্যা',
  'IUPAC Nomenclature': 'IUPAC নামকরণ',
  GOC: 'জৈব রসায়নের সাধারণ ধারণা (GOC)',
  Hydrocarbons: 'হাইড্রোকার্বন',
  'Alcohols & Phenols': 'অ্যালকোহল ও ফেনল',
  'Aldehydes & Ketones': 'অ্যালডিহাইড ও কিটোন',
  Amines: 'অ্যামিন',
  'Grammar Essentials': 'ব্যাকরণের মূল বিষয়',
  Pronunciation: 'উচ্চারণ',
  'Vocabulary Building': 'শব্দভান্ডার বাড়ানো',
  'Public Speaking': 'জনসমক্ষে বক্তৃতা',
  'Interview Skills': 'ইন্টারভিউয়ের দক্ষতা',

  // Batches
  'Maths Morning Batch – A1': 'গণিত সকালের ব্যাচ – A1',
  'Maths Weekend Batch – W1': 'গণিত ছুটির দিনের ব্যাচ – W1',
  'Physics JEE Crash – P1': 'পদার্থবিদ্যা JEE ক্র্যাশ – P1',
  'Chemistry Evening – C1': 'রসায়ন সন্ধ্যার ব্যাচ – C1',
  'English Speaking Club – E1': 'ইংলিশ স্পিকিং ক্লাব – E1',
  'Mon, Wed, Fri': 'সোম, বুধ, শুক্র',
  'Sat, Sun': 'শনি, রবি',
  Daily: 'প্রতিদিন',
  'Tue, Thu': 'মঙ্গল, বৃহস্পতি',
  'Mon – Fri': 'সোম – শুক্র',
  '7:00 AM – 8:30 AM': 'সকাল ৭:০০ – ৮:৩০',
  '10:00 AM – 1:00 PM': 'সকাল ১০:০০ – দুপুর ১:০০',
  '6:00 PM – 7:30 PM': 'সন্ধ্যা ৬:০০ – ৭:৩০',
  '5:00 PM – 6:30 PM': 'বিকেল ৫:০০ – সন্ধ্যা ৬:৩০',
  '8:00 PM – 9:00 PM': 'রাত ৮:০০ – ৯:০০',

  // Documents
  'Calculus Formula Handbook': 'ক্যালকুলাস সূত্র হ্যান্ডবুক',
  'Physics Previous Year Questions (10 yrs)': 'পদার্থবিদ্যা বিগত বছরের প্রশ্ন (১০ বছর)',
  'Organic Reactions Chart': 'জৈব বিক্রিয়ার চার্ট',
  'Full Mock Test Series (15 Tests)': 'সম্পূর্ণ মক টেস্ট সিরিজ (১৫টি টেস্ট)',
  'English Grammar E-Book': 'ইংরেজি ব্যাকরণ ই-বুক',
  'NCERT Exemplar Solutions – Physics': 'NCERT এক্সেম্পলার সমাধান – পদার্থবিদ্যা',
  'Every formula, identity and shortcut for differentiation and integration on one page per topic.':
    'অবকলন ও সমাকলনের সব সূত্র, অভেদ ও শর্টকাট — প্রতি বিষয়ে এক পাতায়।',
  'Chapter-wise PYQs with detailed step-by-step solutions.': 'অধ্যায়ভিত্তিক বিগত বছরের প্রশ্ন, ধাপে ধাপে বিস্তারিত সমাধানসহ।',
  'A free colour-coded chart of all named reactions in the syllabus.': 'সিলেবাসের সব নামযুক্ত বিক্রিয়ার রঙিন চার্ট — একদম ফ্রি।',
  '15 full-length mock tests with OMR sheets and answer keys.': 'OMR শিট ও উত্তরসহ ১৫টি পূর্ণাঙ্গ মক টেস্ট।',
  'Grammar rules with 1000+ practice exercises.': 'ব্যাকরণের নিয়ম ও ১০০০+ অনুশীলনী।',
  'Fully worked solutions for every exemplar problem.': 'প্রতিটি এক্সেম্পলার প্রশ্নের সম্পূর্ণ সমাধান।',

  // Live classes & recordings
  'Fluency Drill: Describing Your Day': 'সাবলীলতার অনুশীলন: আপনার দিনের বর্ণনা',
  'Definite Integrals – Properties': 'নির্দিষ্ট সমাকলন – ধর্মাবলি',
  'Electrostatics: Gauss Law': 'স্থির তড়িৎ: গাউসের সূত্র',
  'GOC – Inductive & Resonance Effects': 'GOC – আবেশী ও অনুরণন প্রভাব',
  'Indefinite Integrals – Substitution': 'অনির্দিষ্ট সমাকলন – প্রতিস্থাপন পদ্ধতি',
  'Laws of Motion – Friction': 'গতির সূত্র – ঘর্ষণ',
  'Limits & Continuity Recap': 'সীমা ও সন্ততা – পুনরালোচনা',
  'Projectile Motion Deep Dive': 'প্রক্ষেপ গতি – বিস্তারিত',
  'IUPAC Naming Shortcuts': 'IUPAC নামকরণের শর্টকাট',
  'Pronunciation Practice – Vowels': 'উচ্চারণ অনুশীলন – স্বরধ্বনি',
};

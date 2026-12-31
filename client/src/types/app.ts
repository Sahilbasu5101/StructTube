// ---------- Classroom Page Types ----------

// Wireframe Image 1 ke bottom tool tabs ke liye Union Type
// 'add-playlist' ko hum action button rakhenge, tab nahi!
export type ClassroomTab = "notepad" | "ai-notes" | "quizzes" | "ask-lecture";

export interface ChapterItem {
  id: string;
  title: string;
  startTime: string;      // e.g. "12:40"
  duration: string;       // e.g. "08:15"
  completed: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;   // options array mein sahi answer ka index (0, 1, 2...)
  explanation: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestampRef?: string;  // optional: e.g. "14:22"
}

export interface Lecture {
  id: string;
  title: string;
  course: string;
  youtubeUrl: string;     // embed URL baad mein use karenge
  durationLabel: string;  // e.g. "1h 45m"
  lengthType: "short" | "medium" | "long"; // Profile donut ring se sync hoga!
  progressPercent: number;
  chapters: ChapterItem[];
  aiSummaryPoints: string[];
  quizzes: QuizQuestion[];
}

// ---------- Profile Page Types ----------

export type ProfileMenuKey =
  | "history"
  | "playlists"
  | "subjects"
  | "study-stats"
  | "notes"
  | "notifications";

export interface BadgeItem {
  id: string;
  name: string;           // e.g. "Starter", "Focused", "Master"
  level: 1 | 2 | 3;       // Wireframe ke 3 badhte diamond sizes ke liye
  description: string;
  unlocked: boolean;
  progressText: string;   // e.g. "24 / 40 lectures"
}

export interface LectureProgressStats {
  totalCompleted: number;
  totalTarget: number;
  short: { done: number; total: number };
  medium: { done: number; total: number };
  long: { done: number; total: number };
}

export interface HeatmapDay {
  date: string;           // "2026-12-31" (ISO format)
  count: number;          // 0 = inactive, 1-4+ = intensity level
}

export interface VideoEntry {
  lectureId: string;
  videoId: string;
  title: string;
  course: string;
  thumbnailUrl: string;
  durationLabel: string;
  addedAt: string;
}

export interface PlaybackProgress {
  lectureId: string;
  videoId: string;
  currentTimeSec: number;
  durationSec: number;
  progressPercent: number;
  completed: boolean;
  lastWatchedAt: string;
}

export interface PlaylistItem {
  id: string;
  title: string;
  subject: string;
  description?: string;
  videos: VideoEntry[];
  lectureIds?: string[];
  lectureCount: number;
  completedCount: number;
  updatedAt?: string;
}

export interface SavedNote {
  id: string;
  lectureTitle: string;
  updatedAt: string;
  preview: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  timeAgo: string;
  read: boolean;
}

export interface UserProfile {
  name: string;
  handle: string;
  bio: string;
  avatarInitials: string;
  currentStreak: number;
  maxStreak: number;
  activeDays: number;
  totalHours: number;
  quote: string;
}
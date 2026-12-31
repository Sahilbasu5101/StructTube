import type {
  BadgeItem,
  ChatMessage,
  HeatmapDay,
  Lecture,
  LectureProgressStats,
  NotificationItem,
  PlaylistItem,
  SavedNote,
  UserProfile,
} from "../types/app";

export const MOCK_USER_PROFILE: UserProfile = {
  name: "Sahill Basu",
  handle: "@sahill.studies",
  bio: "B.Tech CSE · Building consistency one lecture at a time.",
  avatarInitials: "SB",
  currentStreak: 12,
  maxStreak: 56,
  activeDays: 223,
  totalHours: 148,
  quote: "Small daily blocks beat last-night marathons.",
};

export const MOCK_BADGES: BadgeItem[] = [
  {
    id: "badge-1",
    name: "Starter",
    level: 1,
    description: "Completed your first 5 structured lectures.",
    unlocked: true,
    progressText: "5 / 5 lectures",
  },
  {
    id: "badge-2",
    name: "Focused Scholar",
    level: 2,
    description: "Maintained a 7-day learning streak with notes.",
    unlocked: true,
    progressText: "12 / 7 streak days",
  },
  {
    id: "badge-3",
    name: "Deep Master",
    level: 3,
    description: "Complete 40 structured lectures to unlock Gold tier.",
    unlocked: false,
    progressText: "24 / 40 lectures",
  },
];

export const MOCK_LECTURE_PROGRESS: LectureProgressStats = {
  totalCompleted: 24,
  totalTarget: 40,
  short: { done: 12, total: 15 },
  medium: { done: 8, total: 15 },
  long: { done: 4, total: 10 },
};

function generateMockHeatmap(days = 365): HeatmapDay[] {
  const result: HeatmapDay[] = [];
  const today = new Date("2026-12-31T00:00:00Z");

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);

    const dateStr = d.toISOString().slice(0, 10); // "YYYY-MM-DD"
    const dayOfWeek = d.getUTCDay();

    // Deterministic pseudo-pattern: weekdays pe zyada activity, kabhi streak break
    const seed = (i * 17 + dayOfWeek * 31) % 13;
    let count = 0;
    if (seed > 2 && seed <= 5) count = 1;
    else if (seed > 5 && seed <= 8) count = 2;
    else if (seed > 8 && seed <= 10) count = 3;
    else if (seed > 10) count = 4;

    result.push({ date: dateStr, count });
  }

  return result;
}

export const MOCK_HEATMAP: HeatmapDay[] = generateMockHeatmap(365);

export const MOCK_LECTURES: Lecture[] = [
  {
    id: "lec-backprop",
    title: "Backpropagation & Gradient Flow Explained Visually",
    course: "Deep Learning Fundamentals · CS231",
    // YouTube embed format (watch?v= nahi, /embed/ format lagta hai!)
    youtubeUrl: "https://www.youtube.com/embed/Ilg3gGewQ5U",
    durationLabel: "42:18",
    lengthType: "medium",
    progressPercent: 60,
    chapters: [
      {
        id: "ch-1",
        title: "Forward Pass & Activation Caching",
        startTime: "00:00",
        duration: "09:20",
        completed: true,
      },
      {
        id: "ch-2",
        title: "Measuring Error with Loss Functions",
        startTime: "09:20",
        duration: "08:45",
        completed: true,
      },
      {
        id: "ch-3",
        title: "Chain Rule Backward Step by Step",
        startTime: "18:05",
        duration: "11:30",
        completed: true,
      },
      {
        id: "ch-4",
        title: "Updating Weights with Gradient Descent",
        startTime: "29:35",
        duration: "07:10",
        completed: false,
      },
      {
        id: "ch-5",
        title: "Vanishing Gradients & Practical Fixes",
        startTime: "36:45",
        duration: "05:33",
        completed: false,
      },
    ],
    aiSummaryPoints: [
      "Forward pass runs input through each layer and caches intermediate activations so they can be reused later.",
      "Backpropagation applies the calculus chain rule backward from the loss to compute each weight's exact gradient.",
      "Caching upstream derivatives avoids redundant computation — this is why backprop scales to millions of parameters.",
      "Weights are updated opposite to the gradient direction scaled by the learning rate.",
    ],
    quizzes: [
      {
        id: "q-1",
        question: "Which calculus rule drives gradient computation backward through layers?",
        options: [
          "The Chain Rule",
          "L'Hopital's Rule",
          "Simpson's Integration Rule",
          "Bayes' Theorem",
        ],
        correctIndex: 0,
        explanation:
          "The chain rule decomposes the total derivative of the loss into local layer-by-layer derivatives.",
      },
      {
        id: "q-2",
        question: "Why do we cache activations during the forward pass?",
        options: [
          "To reduce GPU VRAM usage",
          "To reuse them when calculating local gradients in the backward pass",
          "To skip the loss function",
          "To shuffle the training dataset",
        ],
        correctIndex: 1,
        explanation:
          "Local derivatives (like sigmoid' or ReLU') depend on forward-pass outputs, so caching avoids recomputing them.",
      },
    ],
  },
  {
    id: "lec-dsa-dp",
    title: "Dynamic Programming: Memoization vs Tabulation",
    course: "DSA Mastery Series",
    youtubeUrl: "https://www.youtube.com/embed/oBt53YbR9Kk",
    durationLabel: "1h 18m",
    lengthType: "long",
    progressPercent: 25,
    chapters: [
      {
        id: "dp-1",
        title: "Recognizing Overlapping Subproblems",
        startTime: "00:00",
        duration: "14:10",
        completed: true,
      },
      {
        id: "dp-2",
        title: "Top-Down Memoization Pattern",
        startTime: "14:10",
        duration: "22:00",
        completed: false,
      },
      {
        id: "dp-3",
        title: "Bottom-Up Tabulation & Space Optimization",
        startTime: "36:10",
        duration: "41:50",
        completed: false,
      },
    ],
    aiSummaryPoints: [
      "DP applies when a problem has both Optimal Substructure and Overlapping Subproblems.",
      "Memoization (top-down) starts with recursion and caches results inside a map/array.",
      "Tabulation (bottom-up) removes recursion stack overhead by filling a table iteratively.",
    ],
    quizzes: [
      {
        id: "dp-q1",
        question: "Which issue can bottom-up tabulation avoid compared to top-down recursion?",
        options: [
          "Hash collisions",
          "Stack overflow from deep recursion",
          "Wrong base cases",
          "Floating-point drift",
        ],
        correctIndex: 1,
        explanation:
          "Tabulation uses loops instead of deep recursive calls, avoiding call-stack limits.",
      },
    ],
  },
];

export const INITIAL_LECTURE_CHAT: ChatMessage[] = [
  {
    id: "msg-1",
    role: "assistant",
    content:
      "Hi! Main is lecture ke context se trained hoon. Kisi bhi timestamp ya concept pe doubt ho to poocho.",
  },
  {
    id: "msg-2",
    role: "user",
    content: "Chain rule yahan exact kyun zaroori hai?",
  },
  {
    id: "msg-3",
    role: "assistant",
    content:
      "Kyunki early layers ke weights loss ko directly affect nahi karte — pehle activations change hoti hain, phir next layer, phir loss. Chain rule har step ka local derivative multiply karke total impact nikalta hai.",
    timestampRef: "18:05",
  },
];

export const MOCK_PLAYLISTS: PlaylistItem[] = [
  {
    id: "pl-1",
    title: "Deep Learning Fundamentals",
    subject: "AI / ML",
    description: "Core neural network intuition and gradient descent.",
    videos: [
      {
        lectureId: "lec-backprop",
        videoId: "Ilg3gGewQ5U",
        title: "Backpropagation & Gradient Flow Explained Visually",
        course: "Deep Learning Fundamentals · CS231",
        thumbnailUrl: "https://i.ytimg.com/vi/Ilg3gGewQ5U/hqdefault.jpg",
        durationLabel: "42:18",
        addedAt: "2026-12-30T10:00:00.000Z",
      },
    ],
    lectureIds: ["lec-backprop"],
    lectureCount: 1,
    completedCount: 0,
    updatedAt: "2026-12-30T10:00:00.000Z",
  },
  {
    id: "pl-2",
    title: "DSA Interview Sprint",
    subject: "Algorithms",
    description: "High-yield problem solving patterns for interviews.",
    videos: [
      {
        lectureId: "lec-dsa-dp",
        videoId: "oBt53YbR9Kk",
        title: "Dynamic Programming: Memoization vs Tabulation",
        course: "DSA Mastery Series",
        thumbnailUrl: "https://i.ytimg.com/vi/oBt53YbR9Kk/hqdefault.jpg",
        durationLabel: "1h 18m",
        addedAt: "2026-12-29T10:00:00.000Z",
      },
    ],
    lectureIds: ["lec-dsa-dp"],
    lectureCount: 1,
    completedCount: 0,
    updatedAt: "2026-12-29T10:00:00.000Z",
  },
  {
    id: "pl-3",
    title: "Operating Systems Revision",
    subject: "Core CS",
    description: "Processes, threads, scheduling, and memory concepts.",
    videos: [],
    lectureIds: [],
    lectureCount: 0,
    completedCount: 0,
    updatedAt: "2026-12-28T10:00:00.000Z",
  },
];

export const MOCK_SUBJECTS = [
  { name: "AI / ML", lectures: 12, hours: 52, colorClass: "bg-sky-deep" },
  { name: "Algorithms", lectures: 18, hours: 64, colorClass: "bg-primary" },
  { name: "Core CS", lectures: 10, hours: 32, colorClass: "bg-mint-deep" },
];

export const MOCK_WEEKLY_HOURS = [
  { day: "Mon", hours: 2.1 },
  { day: "Tue", hours: 1.5 },
  { day: "Wed", hours: 3.0 },
  { day: "Thu", hours: 2.4 },
  { day: "Fri", hours: 1.8 },
  { day: "Sat", hours: 3.2 },
  { day: "Sun", hours: 2.0 },
];

export const MOCK_SAVED_NOTES: SavedNote[] = [
  {
    id: "n-1",
    lectureTitle: "Backpropagation & Gradient Flow",
    updatedAt: "2 hours ago",
    preview:
      "Forward pass caches layer activations -> Backward pass multiplies local gradients using chain rule...",
  },
  {
    id: "n-2",
    lectureTitle: "Dynamic Programming: Memoization vs Tabulation",
    updatedAt: "Yesterday",
    preview:
      "Step 1: Define state. Step 2: Recurrence relation. Step 3: Base case + memo table...",
  },
];

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "nt-1",
    title: "12-day study streak milestone reached!",
    timeAgo: "1h ago",
    read: false,
  },
  {
    id: "nt-2",
    title: "AI Notes ready for 'Backpropagation & Gradient Flow'",
    timeAgo: "4h ago",
    read: false,
  },
  {
    id: "nt-3",
    title: "Quiz score: 2/2 on Chain Rule Basics",
    timeAgo: "Yesterday",
    read: true,
  },
];
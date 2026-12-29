import type { LandingChapter, LandingData } from "../types/landing";

export const DEFAULT_LANDING_DATA: LandingData = {
  brand: "StructTube",
  marqueeCourses: [
    "MIT 6.S191 · Deep Learning Fundamentals",
    "Stanford CS229 · Machine Learning",
    "Harvard CS50 · Web Systems",
    "MIT 18.06 · Linear Algebra",
    "Khan Academy · Organic Chemistry",
    "Yale PSYC 110 · Introduction to Psychology",
  ],
  featuredLecture: {
    course: "MIT 6.S191 · 4h 52m",
    title: "Deep Learning Fundamentals",
    progress: 42,
    streakDays: 6,
    weeklyStudyTime: "3h 40m",
  },
};

export const DASHBOARD_CHAPTERS: LandingChapter[] = [
  {
    id: 1,
    title: "Why neural networks work",
    duration: "18 min",
    status: "done",
  },
  {
    id: 2,
    title: "Perceptrons & activation",
    duration: "24 min",
    status: "done",
  },
  {
    id: 3,
    title: "Backpropagation step by step",
    duration: "Playing now",
    status: "current",
  },
  {
    id: 4,
    title: "Gradient descent variants",
    duration: "24 min",
    status: "upcoming",
  },
  {
    id: 5,
    title: "Regularization & dropout",
    duration: "21 min",
    status: "upcoming",
  },
];

export const WEEKLY_STUDY_BARS = [
  { day: "M", minutes: 34 },
  { day: "T", minutes: 48 },
  { day: "W", minutes: 22 },
  { day: "T", minutes: 56 },
  { day: "F", minutes: 64 },
  { day: "S", minutes: 40 },
  { day: "S", minutes: 16 },
];

export const TRANSCRIPT_LINES = [
  {
    time: "46:58",
    text: "Start with the loss computed at the final output layer.",
    active: false,
  },
  {
    time: "47:32",
    text: "Multiply incoming upstream gradients by the local derivative at every layer.",
    active: true,
  },
  {
    time: "48:04",
    text: "Each weight update moves opposite to its partial derivative.",
    active: false,
  },
  {
    time: "48:29",
    text: "That single chain rule pass lets us train million-parameter graphs fast.",
    active: false,
  },
];

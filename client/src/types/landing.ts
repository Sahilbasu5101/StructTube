export interface LandingChapter {
  id: number;
  title: string;
  duration: string;
  status: "done" | "current" | "upcoming";
}

export interface LandingData {
  brand: string;
  marqueeCourses: string[];
  featuredLecture: {
    course: string;
    title: string;
    progress: number;
    streakDays: number;
    weeklyStudyTime: string;
  };
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export type AuthModalMode = "login" | "signup";

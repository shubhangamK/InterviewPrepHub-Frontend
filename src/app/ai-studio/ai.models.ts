// Contracts of the Spring Boot /api/ai endpoints.

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type ExperienceLevel = 'INTERN' | 'FRESHER' | 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD';
export type QuestionType = 'THEORETICAL' | 'CODING' | 'SCENARIO' | 'SYSTEM_DESIGN' | 'BEHAVIORAL';
export type QuestionSource = 'GENERATED' | 'RESUME' | 'MOCK_INTERVIEW';
export type InterviewStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface AiStatus {
  provider: string;
  model: string;
  configured: boolean;
}

export interface GenerateQuestionsRequest {
  technology: string;
  topic?: string;
  difficulty: Difficulty;
  experienceLevel: ExperienceLevel;
  questionTypes: QuestionType[];
  count: number;
}

export interface GeneratedQuestion {
  id: number;
  technology: string;
  topic: string | null;
  difficulty: Difficulty;
  experienceLevel: ExperienceLevel | null;
  questionType: QuestionType;
  source: QuestionSource;
  resumeId: number | null;
  question: string;
  answer: string | null;
  explanation: string | null;
  example: string | null;
  followUpQuestions: string[];
  keyPoints: string[];
  basedOn: string | null;
  createdAt: string;
}

export interface GenerateQuestionsResponse {
  questions: GeneratedQuestion[];
  requested: number;
  duplicatesSkipped: number;
  provider: string;
  model: string;
}

export interface EvaluateAnswerRequest {
  questionId?: number;
  question?: string;
  answer: string;
  technology?: string;
  topic?: string;
  difficulty?: Difficulty;
  questionType?: QuestionType;
  language?: string;
}

export interface CodingAnalysis {
  isCorrect: boolean | null;
  edgeCasesHandled: string[] | null;
  edgeCasesMissed: string[] | null;
  timeComplexity: string | null;
  spaceComplexity: string | null;
  optimalTimeComplexity: string | null;
  codeQualityNotes: string[] | null;
}

export interface Evaluation {
  id: number;
  questionId: number | null;
  mockSessionId: number | null;
  question: string;
  answer: string;
  technology: string | null;
  topic: string | null;
  difficulty: Difficulty | null;
  questionType: QuestionType | null;
  overallScore: number;
  scores: {
    correctness: number | null;
    completeness: number | null;
    technicalDepth: number | null;
    clarity: number | null;
    relevance: number | null;
  };
  strengths: string[];
  weaknesses: string[];
  missingConcepts: string[];
  suggestedImprovements: string[];
  idealAnswer: string;
  summary: string | null;
  codingAnalysis: CodingAnalysis | null;
  createdAt: string;
}

export interface StartMockInterviewRequest {
  role: string;
  technology: string;
  difficulty: Difficulty;
  experienceLevel: ExperienceLevel;
  totalQuestions: number;
}

export interface MockTurn {
  id: number;
  turnNumber: number;
  question: string;
  questionType: QuestionType | null;
  topic: string | null;
  difficulty: Difficulty;
  answer: string | null;
  score: number | null;
  evaluationId: number | null;
  askedAt: string;
  answeredAt: string | null;
}

export interface MockReport {
  overallScore: number | null;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  improvementAreas: string[];
  topicBreakdown: { topic: string; score: number | null; comment: string | null }[] | null;
  recommendation: string | null;
  generatedBy: 'AI' | 'AGGREGATE' | string;
}

export interface MockSession {
  id: number;
  role: string;
  technology: string;
  experienceLevel: ExperienceLevel | null;
  initialDifficulty: Difficulty;
  currentDifficulty: Difficulty;
  status: InterviewStatus;
  totalQuestions: number;
  questionsAnswered: number;
  averageScore: number | null;
  currentQuestion?: MockTurn;
  turns?: MockTurn[];
  report?: MockReport;
  startedAt: string;
  completedAt: string | null;
}

export interface MockAnswerResponse {
  evaluation: Evaluation;
  difficultyChange: 'UP' | 'DOWN' | 'SAME';
  session: MockSession;
  nextQuestionError?: string;
}

export interface TopicPerformance {
  technology: string;
  topic: string;
  attempts: number;
  averageScore: number;
  latestScore: number | null;
  trend: 'NEW' | 'IMPROVING' | 'DECLINING' | 'STABLE';
  lastPracticed: string;
}

export interface Insights {
  totalEvaluations: number;
  averageScore: number | null;
  completedMockInterviews: number;
  averageMockScore: number | null;
  topics: TopicPerformance[];
  weakTopics: TopicPerformance[];
  strongTopics: TopicPerformance[];
  frequentMissingConcepts: { concept: string; occurrences: number }[];
  recommendedQuestions: GeneratedQuestion[];
  recommendedTopics: string[];
}

export interface RoadmapPlan {
  summary: string;
  focusAreas: { topic: string; reason: string | null; priority: string | null }[];
  weeks: {
    week: number | null;
    theme: string;
    goals: string[] | null;
    topics: string[] | null;
    practiceTasks: string[] | null;
    milestone: string | null;
  }[];
  dailyHabits: string[] | null;
}

export interface Roadmap {
  id: number;
  targetRole: string;
  weeks: number;
  hoursPerWeek: number | null;
  roadmap: RoadmapPlan;
  createdAt: string;
}

export interface Progress {
  days: number;
  daily: { date: string; answers: number; averageScore: number }[];
  mockInterviews: { sessionId: number; date: string; technology: string; score: number | null }[];
}

export interface ResumeProfile {
  summary: string | null;
  totalExperienceYears: number | null;
  currentRole: string | null;
  skills: { name: string; category: string | null }[];
  technologies: string[];
  experience: { company: string | null; role: string | null; duration: string | null; highlights: string[] | null }[];
  projects: { name: string; description: string | null; technologies: string[] | null; role: string | null; highlights: string[] | null }[];
  education: string[] | null;
}

export interface Resume {
  id: number;
  fileName: string;
  sizeBytes: number;
  profile: ResumeProfile | null;
  createdAt: string;
}

export interface ResumeQuestionsRequest {
  count: number;
  difficulty: Difficulty;
  focus: 'PROJECTS' | 'SKILLS' | 'EXPERIENCE' | 'MIXED';
  targetRole?: string;
}

export const DIFFICULTIES: Difficulty[] = ['EASY', 'MEDIUM', 'HARD'];
export const LEVELS: ExperienceLevel[] = ['INTERN', 'FRESHER', 'JUNIOR', 'MID', 'SENIOR', 'LEAD'];
export const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'THEORETICAL', label: 'Theory' },
  { value: 'CODING', label: 'Coding' },
  { value: 'SCENARIO', label: 'Scenario' },
  { value: 'SYSTEM_DESIGN', label: 'System design' },
  { value: 'BEHAVIORAL', label: 'Behavioral' }
];
export const TECHNOLOGIES = ['Java', 'Python', 'Spring Boot', 'Django', 'FastAPI', 'SQL', 'PostgreSQL', 'System Design',
  'DSA', 'JavaScript', 'TypeScript', 'Angular', 'React', 'Node.js', 'Docker', 'Kubernetes', 'AWS', 'Kafka',
  'Redis', 'Machine Learning', 'LLM / GenAI'];

// Course Types for the Course Generation Feature

// Quiz option structure
export interface QuizOption {
  id: string;
  text: string;
}

// Quiz question structure
export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation?: string;
}

// Quiz for a lesson or module
export interface Quiz {
  id: string;
  title?: string;
  questions: QuizQuestion[];
}

// Podcast audio structure
export interface PodcastAudio {
  url: string;
  duration: number;
  transcript: string;
}

// Lesson structure within a module
export interface Lesson {
  id: string;
  title: string;
  content: string;
  duration?: string;
  order: number;
  quiz?: Quiz;
  images?: APICourseImage[]; // Images specific to this lesson
  objectives?: string[]; // Learning objectives
  keyTakeaways?: string[]; // Key takeaways
}

// Module structure within a course
export interface CourseModule {
  id: string;
  title: string;
  description?: string;
  lessons: Lesson[];
  quiz?: Quiz;
  images?: CourseImage[];
  order: number;
}

// Course image structure
export interface CourseImage {
  url: string;
  alt: string;
  caption?: string;
}

// Complete course structure
export interface Course {
  id?: string;
  title: string;
  description?: string;
  modules: CourseModule[];
  totalDuration?: string;
  difficulty?: "beginner" | "intermediate" | "advanced";
  tags?: string[];
  createdAt?: string;
  thumbnail?: string;
  podcastAudio?: PodcastAudio;
}

// Course generation request
export interface CourseGenerateRequest {
  sessionId?: string;
  message: string;
  processor: "lite" | "core";
  title?: string;
}

// Course generation stream events
export type CourseStreamEventType =
  | "mastra_agent_start"
  | "step_start"
  | "step_complete"
  | "research_progress"
  | "structure_progress"
  | "course_structure_generated"
  | "course_images_fetched"
  | "audio_progress"
  | "mastra_final_response"
  | "mastra_error"
  | "mastra_complete";

// Base stream event data
export interface CourseStreamEventData {
  sessionId?: string;
  messageId?: string;
  userId?: string;
  timestamp?: string;
  agent?: string;
}

// Agent start event data
export interface AgentStartEventData extends CourseStreamEventData {
  query: string;
  model: string;
  threadId?: string;
}

// Step event data
export interface StepEventData extends CourseStreamEventData {
  step: number;
  name: "Research" | "Structure" | "Images" | "Podcast";
}

// Research progress event data
export interface ResearchProgressEventData extends CourseStreamEventData {
  phase: "initializing" | "searching" | "analyzing" | "finalizing";
  message: string;
  progress: number;
  sourcesRead?: number;
  sourcesTotal?: number;
}

// Structure progress event data
export interface StructureProgressEventData extends CourseStreamEventData {
  phase: "designing" | "organizing" | "completed";
  message: string;
  progress: number;
}

// Audio progress event data
export interface AudioProgressEventData extends CourseStreamEventData {
  phase: "scripting" | "generating" | "completed";
  message: string;
  progress: number;
}

// Course structure generated event data
export interface CourseStructureGeneratedEventData
  extends CourseStreamEventData {
  modulesCount: number;
  title: string;
}

// Course images fetched event data
export interface CourseImagesFetchedEventData extends CourseStreamEventData {
  imagesCount: number;
}

// Final response event data with complete course
export interface CourseFinalResponseEventData extends CourseStreamEventData {
  course: Course;
  sources?: string[];
  metrics?: {
    researchTime?: string;
    structureTime?: string;
    totalTime?: string;
    sourcesFound?: number;
  };
}

// Error event data
export interface CourseErrorEventData extends CourseStreamEventData {
  error: string;
  code?: string;
}

// Complete event data
export interface CourseCompleteEventData extends CourseStreamEventData {
  success: boolean;
}

// Union type for all stream events
export interface CourseStreamEvent {
  type: CourseStreamEventType;
  data:
    | AgentStartEventData
    | StepEventData
    | ResearchProgressEventData
    | StructureProgressEventData
    | CourseStructureGeneratedEventData
    | CourseImagesFetchedEventData
    | CourseFinalResponseEventData
    | CourseErrorEventData
    | CourseCompleteEventData
    | CourseStreamEventData;
}

// Quiz answer state for tracking user progress
export interface QuizAnswerState {
  questionId: string;
  selectedOptionId: string | null;
  isCorrect: boolean | null;
  isAnswered: boolean;
}

// Course progress tracking
export interface CourseProgress {
  courseId: string;
  completedLessons: string[];
  completedModules: string[];
  quizResults: {
    moduleId: string;
    quizId: string;
    answers: QuizAnswerState[];
    score: number;
    completed: boolean;
  }[];
  currentModuleIndex: number;
  currentLessonIndex: number;
  overallProgress: number;
}

// Course streaming state
export interface CourseStreamingState {
  isStreaming: boolean;
  error: string | null;
  currentStep: "Research" | "Structure" | "Images" | "Podcast" | null;
  currentStepNumber: number;
  totalSteps: number;
  progress: number;
  progressMessage: string | null;
  course: Course | null;
  sessionId: string | null;
  sources: string[];
  metrics: {
    researchTime?: string;
    structureTime?: string;
    totalTime?: string;
    sourcesFound?: number;
  } | null;
}

// API Course Image Structure
export interface APICourseImage {
  url: string;
  title: string;
}

// API Quiz Question Structure
export interface APIQuizQuestion {
  options: string[];
  question: string;
  correctAnswer: number;
  explanation?: string;
}

// API Lesson Structure
export interface APILesson {
  quiz: APIQuizQuestion[];
  title: string;
  images: APICourseImage[];
  content: string;
  imageSlots: number;
  objectives: string[];
  keyTakeaways: string[];
  lessonNumber: number;
  duration?: string;
}

// API Module Structure
export interface APIModule {
  title: string;
  lessons: APILesson[];
  duration: string;
  moduleNumber: number;
  description?: string;
}

// API Course Overview
export interface APICourseOverview {
  level: string;
  duration: string;
  prerequisites?: string[];
  description?: string;
}

// API Course Structure (from streaming events)
export interface APICourseStructure {
  title: string;
  modules: APIModule[];
  overview: APICourseOverview;
  description?: string;
}

// Course Metadata from streaming events
export interface CourseMetadata {
  level: string;
  title: string;
  duration: string;
  description: string;
  imagesCount: number;
  lessonsCount: number;
  modulesCount: number;
}

// Mastra Agent Start Event Data
export interface MastraAgentStartEventData {
  agent: string;
  model: string;
  query: string;
  userId: string;
  threadId: string;
  messageId: string;
  sessionId: string;
  timestamp: string;
  [key: string]: unknown; // Index signature for compatibility
}

// Step Event Data
export interface StepStartEventData {
  name: string;
  step: number;
  agent: string;
  userId: string;
  messageId: string;
  sessionId: string;
  timestamp: string;
  [key: string]: unknown; // Index signature for compatibility
}

export interface StepCompleteEventData {
  name: string;
  step: number;
  agent: string;
  userId: string;
  messageId: string;
  sessionId: string;
  timestamp: string;
  [key: string]: unknown; // Index signature for compatibility
}

// Research Progress Event Data
export interface ResearchProgressEvent {
  agent: string;
  phase: "gathering" | "analyzing" | "completed";
  userId: string;
  message: string;
  progress: number;
  messageId: string;
  sessionId: string;
  timestamp: string;
  sourcesRead: number;
  sourcesTotal: number;
  [key: string]: unknown; // Index signature for compatibility
}

// Structure Progress Event Data
export interface StructureProgressEvent {
  agent: string;
  phase: "designing" | "organizing" | "completed";
  userId: string;
  message: string;
  progress: number;
  messageId: string;
  sessionId: string;
  timestamp: string;
  [key: string]: unknown; // Index signature for compatibility
}

// Course Structure Generated Event Data
export interface CourseStructureGeneratedEvent {
  agent: string;
  title: string;
  userId: string;
  messageId: string;
  sessionId: string;
  timestamp: string;
  modulesCount: number;
  [key: string]: unknown; // Index signature for compatibility
}

// Mastra Final Response Event Data
export interface MastraFinalResponseEventData {
  agent: string;
  answer: string;
  userId: string;
  messageId: string;
  sessionId: string;
  timestamp: string;
  courseMetadata: CourseMetadata;
  courseStructure: APICourseStructure;
  podcastAudio?: PodcastAudio;
  [key: string]: unknown; // Index signature for compatibility
}

// Mastra Complete Event Data
export interface MastraCompleteEventData {
  agent: string;
  runId: string;
  userId: string;
  messageId: string;
  sessionId: string;
  timestamp: string;
  [key: string]: unknown; // Index signature for compatibility
}

// Union type for all streaming event data
export type CourseStreamingEventData =
  | MastraAgentStartEventData
  | StepStartEventData
  | StepCompleteEventData
  | ResearchProgressEvent
  | StructureProgressEvent
  | CourseStructureGeneratedEvent
  | MastraFinalResponseEventData
  | MastraCompleteEventData;

// Streaming Event Structure
export interface CourseStreamingEvent {
  data: CourseStreamingEventData;
  type:
    | "mastra_agent_start"
    | "step_start"
    | "step_complete"
    | "research_progress"
    | "structure_progress"
    | "course_structure_generated"
    | "mastra_final_response"
    | "mastra_complete";
}

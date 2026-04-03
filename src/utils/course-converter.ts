import {
  Course,
  APIModule,
  APILesson,
  APICourseStructure,
  QuizOption,
  QuizQuestion,
  Quiz,
  Lesson,
  CourseModule,
} from "@/types/course";

/**
 * Converts an API quiz question to the Quiz interface format
 */
function convertQuizQuestion(
  question: {
    options: string[];
    question: string;
    correctAnswer: number;
    explanation?: string;
  },
  questionIndex: number,
  moduleIndex: number,
  lessonIndex: number
): QuizQuestion {
  const options: QuizOption[] = question.options.map((opt, optIndex) => ({
    id: `m${moduleIndex}-l${lessonIndex}-q${questionIndex}-opt${optIndex}`,
    text: opt,
  }));

  return {
    id: `m${moduleIndex}-l${lessonIndex}-q${questionIndex}`,
    question: question.question || "",
    options,
    correctOptionId: options[question.correctAnswer]?.id || options[0]?.id,
    explanation: question.explanation,
  };
}

/**
 * Converts an API lesson to the Lesson interface format
 */
function convertLesson(
  lesson: APILesson,
  lessonIndex: number,
  moduleIndex: number
): Lesson {
  return {
    id: `lesson-${moduleIndex}-${lessonIndex}`,
    title: lesson.title || `Lesson ${lessonIndex + 1}`,
    content: lesson.content || "",
    duration: lesson.duration,
    order: lesson.lessonNumber || lessonIndex + 1,
    objectives: lesson.objectives,
    keyTakeaways: lesson.keyTakeaways,
    images: lesson.images,
  };
}

/**
 * Creates a module quiz from all lesson quizzes
 */
function createModuleQuiz(
  module: APIModule,
  moduleIndex: number
): Quiz | undefined {
  const allQuestions: QuizQuestion[] = [];

  module.lessons.forEach((lesson, lessonIndex) => {
    if (lesson.quiz && Array.isArray(lesson.quiz) && lesson.quiz.length > 0) {
      lesson.quiz.forEach((q, qIndex) => {
        allQuestions.push(
          convertQuizQuestion(q, qIndex, moduleIndex, lessonIndex)
        );
      });
    }
  });

  if (allQuestions.length === 0) {
    return undefined;
  }

  return {
    id: `quiz-module-${moduleIndex}`,
    title: `${module.title} Quiz`,
    questions: allQuestions,
  };
}

/**
 * Converts an API module to the CourseModule interface format
 */
function convertModule(module: APIModule, moduleIndex: number): CourseModule {
  const lessons = module.lessons.map((lesson, lessonIndex) =>
    convertLesson(lesson, lessonIndex, moduleIndex)
  );

  const moduleQuiz = createModuleQuiz(module, moduleIndex);

  return {
    id: `module-${moduleIndex}`,
    title: module.title || `Module ${moduleIndex + 1}`,
    description: module.description,
    lessons,
    quiz: moduleQuiz,
    order: module.moduleNumber || moduleIndex + 1,
  };
}

/**
 * Converts API course structure to Course interface
 * This handles the transformation from the backend API response to our frontend Course type
 */
export function convertAPICourseStructureToCourse(
  courseStructure: APICourseStructure,
  sessionId?: string,
  podcastAudio?: { url: string; duration: number; transcript: string }
): Course | null {
  if (!courseStructure || !courseStructure.modules) {
    return null;
  }

  try {
    const modules = courseStructure.modules.map((module, index) =>
      convertModule(module, index)
    );

    return {
      id: sessionId,
      title: courseStructure.title || "Course",
      description:
        courseStructure.overview?.description || courseStructure.description,
      modules,
      totalDuration: courseStructure.overview?.duration || "",
      difficulty:
        (courseStructure.overview?.level?.toLowerCase() as
          | "beginner"
          | "intermediate"
          | "advanced") || "beginner",
      podcastAudio: podcastAudio,
    };
  } catch (error) {
    console.error("Error converting course structure:", error);
    return null;
  }
}

/**
 * Type guard to check if data is APICourseStructure
 */
export function isAPICourseStructure(
  data: unknown
): data is APICourseStructure {
  if (!data || typeof data !== "object") return false;

  const obj = data as Record<string, unknown>;
  return (
    typeof obj.title === "string" &&
    Array.isArray(obj.modules) &&
    obj.modules.length > 0
  );
}

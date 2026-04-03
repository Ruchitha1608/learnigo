"use client";

import React, { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Course, CourseProgress, QuizAnswerState } from "@/types/course";
import { CourseSidebar } from "./CourseSidebar";
import { CourseMobileNav } from "./CourseMobileNav";
import { LessonContent } from "./LessonContent";
import { QuizComponent } from "./QuizComponent";
import { Button } from "@/components/ui/button";
import { Award, CheckCircle2 } from "lucide-react";

interface CourseViewerProps {
  course: Course;
  onProgressUpdate?: (progress: CourseProgress) => void;
  className?: string;
}

type ViewMode = "lesson" | "quiz";

export const CourseViewer: React.FC<CourseViewerProps> = ({
  course,
  onProgressUpdate,
  className,
}) => {
  // State
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>("lesson");
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [quizResults, setQuizResults] = useState<
    {
      moduleId: string;
      quizId: string;
      score: number;
      completed: boolean;
      answers: QuizAnswerState[];
    }[]
  >([]);
  const [showCourseComplete, setShowCourseComplete] = useState(false);

  // Current module and lesson
  const currentModule = course.modules[currentModuleIndex];
  const currentLesson = currentModule?.lessons[currentLessonIndex];
  const totalLessonsInModule = currentModule?.lessons.length || 0;

  // Calculate overall progress
  const overallProgress = useMemo(() => {
    const totalLessons = course.modules.reduce(
      (acc, m) => acc + m.lessons.length,
      0,
    );
    return totalLessons > 0
      ? Math.round((completedLessons.length / totalLessons) * 100)
      : 0;
  }, [course.modules, completedLessons]);

  // Update progress callback
  const updateProgress = useCallback(() => {
    const progress: CourseProgress = {
      courseId: course.id || "",
      completedLessons,
      completedModules,
      quizResults,
      currentModuleIndex,
      currentLessonIndex,
      overallProgress,
    };
    onProgressUpdate?.(progress);
  }, [
    course.id,
    completedLessons,
    completedModules,
    quizResults,
    currentModuleIndex,
    currentLessonIndex,
    overallProgress,
    onProgressUpdate,
  ]);

  // Navigation handlers
  const handleSelectLesson = useCallback(
    (moduleIndex: number, lessonIndex: number) => {
      setCurrentModuleIndex(moduleIndex);
      setCurrentLessonIndex(lessonIndex);
      setViewMode("lesson");
    },
    [],
  );

  const handleSelectQuiz = useCallback((moduleIndex: number) => {
    setCurrentModuleIndex(moduleIndex);
    setViewMode("quiz");
  }, []);

  const handleCompleteLesson = useCallback(() => {
    if (currentLesson && !completedLessons.includes(currentLesson.id)) {
      setCompletedLessons((prev) => [...prev, currentLesson.id]);
      updateProgress();
    }
  }, [currentLesson, completedLessons, updateProgress]);

  const handlePreviousLesson = useCallback(() => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    } else if (currentModuleIndex > 0) {
      const prevModule = course.modules[currentModuleIndex - 1];
      setCurrentModuleIndex(currentModuleIndex - 1);
      setCurrentLessonIndex(prevModule.lessons.length - 1);
    }
    setViewMode("lesson");
  }, [currentLessonIndex, currentModuleIndex, course.modules]);

  const handleNextLesson = useCallback(() => {
    // Mark current lesson as complete if not already
    if (currentLesson && !completedLessons.includes(currentLesson.id)) {
      setCompletedLessons((prev) => [...prev, currentLesson.id]);
    }

    if (currentLessonIndex < totalLessonsInModule - 1) {
      // Go to next lesson in module
      setCurrentLessonIndex(currentLessonIndex + 1);
    } else if (currentModule?.quiz) {
      // Go to quiz if available
      setViewMode("quiz");
    } else if (currentModuleIndex < course.modules.length - 1) {
      // Go to next module
      setCurrentModuleIndex(currentModuleIndex + 1);
      setCurrentLessonIndex(0);
      // Mark current module as complete
      if (!completedModules.includes(currentModule.id)) {
        setCompletedModules((prev) => [...prev, currentModule.id]);
      }
    } else {
      // Course complete
      if (!completedModules.includes(currentModule.id)) {
        setCompletedModules((prev) => [...prev, currentModule.id]);
      }
      setShowCourseComplete(true);
    }
    updateProgress();
  }, [
    currentLesson,
    currentLessonIndex,
    totalLessonsInModule,
    currentModule,
    currentModuleIndex,
    course.modules.length,
    completedLessons,
    completedModules,
    updateProgress,
  ]);

  const handleQuizComplete = useCallback(
    (score: number, total: number, answers: QuizAnswerState[]) => {
      if (currentModule?.quiz) {
        const result = {
          moduleId: currentModule.id,
          quizId: currentModule.quiz.id,
          score,
          completed: true,
          answers,
        };

        setQuizResults((prev) => {
          const existing = prev.findIndex(
            (r) => r.quizId === currentModule.quiz!.id,
          );
          if (existing >= 0) {
            const updated = [...prev];
            updated[existing] = result;
            return updated;
          }
          return [...prev, result];
        });

        // Mark module as complete after quiz
        if (!completedModules.includes(currentModule.id)) {
          setCompletedModules((prev) => [...prev, currentModule.id]);
        }

        // Go to next module or show completion
        if (currentModuleIndex < course.modules.length - 1) {
          setTimeout(() => {
            setCurrentModuleIndex(currentModuleIndex + 1);
            setCurrentLessonIndex(0);
            setViewMode("lesson");
          }, 1500);
        } else {
          setShowCourseComplete(true);
        }

        updateProgress();
      }
    },
    [
      currentModule,
      currentModuleIndex,
      course.modules.length,
      completedModules,
      updateProgress,
    ],
  );

  const hasPreviousLesson = currentLessonIndex > 0 || currentModuleIndex > 0;
  const hasNextLesson =
    currentLessonIndex < totalLessonsInModule - 1 ||
    currentModuleIndex < course.modules.length - 1;
  const isLastLessonBeforeQuiz =
    currentLessonIndex === totalLessonsInModule - 1 && !!currentModule?.quiz;

  // Course completion screen
  if (showCourseComplete) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-6 p-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-100">
            <Award className="w-10 h-10 text-emerald-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">
              Course Completed!
            </h2>
            <p className="text-muted-foreground max-w-md">
              Congratulations! You&apos;ve completed &quot;{course.title}&quot;.
              You can review any lesson or quiz at any time.
            </p>
          </div>
          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground">
                {completedLessons.length}
              </div>
              <div className="text-sm text-muted-foreground">Lessons</div>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <div className="text-3xl font-bold text-foreground">
                {quizResults.length}
              </div>
              <div className="text-sm text-muted-foreground">Quizzes</div>
            </div>
            <div className="w-px h-12 bg-border" />
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-600">
                {overallProgress}%
              </div>
              <div className="text-sm text-muted-foreground">Complete</div>
            </div>
          </div>
          <Button
            onClick={() => setShowCourseComplete(false)}
            variant="outline"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Review Course
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-full overflow-hidden relative p-4 gap-4",
        className,
      )}
    >
      {/* Desktop Sidebar - Only visible on lg screens and above */}
      <div className="hidden lg:block w-95 shrink-0">
        <CourseSidebar
          modules={course.modules}
          currentModuleIndex={currentModuleIndex}
          currentLessonIndex={currentLessonIndex}
          currentViewMode={viewMode}
          completedLessons={completedLessons}
          completedModules={completedModules}
          courseTitle={course.title}
          courseImage={course.thumbnail}
          onSelectLesson={handleSelectLesson}
          onSelectQuiz={handleSelectQuiz}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto">
          {/* Mobile Navigation Dropdown - Only visible on mobile/tablet */}
          <div className="lg:hidden sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 pb-4 mb-2">
            <CourseMobileNav
              modules={course.modules}
              currentModuleIndex={currentModuleIndex}
              currentLessonIndex={currentLessonIndex}
              currentViewMode={viewMode}
              completedLessons={completedLessons}
              onSelectLesson={handleSelectLesson}
              onSelectQuiz={handleSelectQuiz}
            />
          </div>

          <AnimatePresence mode="wait">
            {viewMode === "lesson" && currentLesson && (
              <LessonContent
                key={`lesson-${currentLesson.id}`}
                lesson={currentLesson}
                module={currentModule}
                moduleIndex={currentModuleIndex}
                lessonIndex={currentLessonIndex}
                totalLessons={totalLessonsInModule}
                isCompleted={completedLessons.includes(currentLesson.id)}
                onComplete={handleCompleteLesson}
                onPrevious={handlePreviousLesson}
                onNext={handleNextLesson}
                hasPrevious={hasPreviousLesson}
                hasNext={hasNextLesson || !!currentModule?.quiz}
                isLastLessonBeforeQuiz={isLastLessonBeforeQuiz}
                podcastAudio={course.podcastAudio}
                courseImage={
                  course.thumbnail ||
                  course.modules?.[0]?.lessons?.[0]?.images?.[0]?.url
                }
              />
            )}

            {viewMode === "quiz" && currentModule?.quiz && (
              <motion.div
                key={`quiz-${currentModule.quiz.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-4">
                  <p className="text-xl mb-1 text-brand-orange">Module Quiz</p>
                  <h2 className="text-base font-semibold text-foreground">
                    {currentModule.title}
                  </h2>
                </div>
                <QuizComponent
                  quiz={currentModule.quiz}
                  onComplete={handleQuizComplete}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default CourseViewer;

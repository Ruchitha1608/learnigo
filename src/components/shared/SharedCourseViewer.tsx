'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Course } from '@/types/course';
import { CourseSidebar } from '@/components/courses/CourseSidebar';
import { CourseMobileNav } from '@/components/courses/CourseMobileNav';
import { SharedLessonContent } from './SharedLessonContent';
import { SharedQuizComponent } from './SharedQuizComponent';

interface SharedCourseViewerProps {
  course: Course;
  className?: string;
}

type ViewMode = 'lesson' | 'quiz';

export const SharedCourseViewer: React.FC<SharedCourseViewerProps> = ({
  course,
  className,
}) => {
  // State
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [viewMode, setViewMode] = useState<ViewMode>('lesson');
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [completedModules, setCompletedModules] = useState<string[]>([]);

  // Current module and lesson
  const currentModule = course.modules[currentModuleIndex];
  const currentLesson = currentModule?.lessons[currentLessonIndex];
  const totalLessonsInModule = currentModule?.lessons.length || 0;

  // Navigation handlers
  const handleSelectLesson = useCallback((moduleIndex: number, lessonIndex: number) => {
    setCurrentModuleIndex(moduleIndex);
    setCurrentLessonIndex(lessonIndex);
    setViewMode('lesson');
  }, []);

  const handleSelectQuiz = useCallback((moduleIndex: number) => {
    setCurrentModuleIndex(moduleIndex);
    setViewMode('quiz');
  }, []);

  const handleCompleteLesson = useCallback(() => {
    if (currentLesson && !completedLessons.includes(currentLesson.id)) {
      setCompletedLessons((prev) => [...prev, currentLesson.id]);
    }
  }, [currentLesson, completedLessons]);

  const handlePreviousLesson = useCallback(() => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    } else if (currentModuleIndex > 0) {
      const prevModule = course.modules[currentModuleIndex - 1];
      setCurrentModuleIndex(currentModuleIndex - 1);
      setCurrentLessonIndex(prevModule.lessons.length - 1);
    }
    setViewMode('lesson');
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
      setViewMode('quiz');
    } else if (currentModuleIndex < course.modules.length - 1) {
      // Go to next module
      setCurrentModuleIndex(currentModuleIndex + 1);
      setCurrentLessonIndex(0);
      // Mark current module as complete
      if (!completedModules.includes(currentModule.id)) {
        setCompletedModules((prev) => [...prev, currentModule.id]);
      }
    } else {
      // Course complete - just mark final module
      if (!completedModules.includes(currentModule.id)) {
        setCompletedModules((prev) => [...prev, currentModule.id]);
      }
    }
  }, [
    currentLesson,
    currentLessonIndex,
    totalLessonsInModule,
    currentModule,
    currentModuleIndex,
    course.modules.length,
    completedLessons,
    completedModules,
  ]);

  const handleQuizComplete = useCallback(
    () => {
      if (currentModule?.quiz) {
        // Mark module as complete after quiz
        if (!completedModules.includes(currentModule.id)) {
          setCompletedModules((prev) => [...prev, currentModule.id]);
        }

        // Go to next module
        if (currentModuleIndex < course.modules.length - 1) {
          setTimeout(() => {
            setCurrentModuleIndex(currentModuleIndex + 1);
            setCurrentLessonIndex(0);
            setViewMode('lesson');
          }, 1500);
        }
      }
    },
    [currentModule, currentModuleIndex, course.modules.length, completedModules]
  );

  const hasPreviousLesson = currentLessonIndex > 0 || currentModuleIndex > 0;
  const hasNextLesson = currentLessonIndex < totalLessonsInModule - 1 || currentModuleIndex < course.modules.length - 1;
  const isLastLessonBeforeQuiz = currentLessonIndex === totalLessonsInModule - 1 && !!currentModule?.quiz;

  return (
    <div className={cn('flex h-full min-h-[calc(100vh-180px)] relative', className)}>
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
          className="h-full"
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
          {/* Mobile Navigation Dropdown - Only visible on mobile/tablet */}
          <CourseMobileNav
            modules={course.modules}
            currentModuleIndex={currentModuleIndex}
            currentLessonIndex={currentLessonIndex}
            currentViewMode={viewMode}
            completedLessons={completedLessons}
            onSelectLesson={handleSelectLesson}
            onSelectQuiz={handleSelectQuiz}
            className="mb-6"
          />

          <AnimatePresence mode="wait">
            {viewMode === 'lesson' && currentLesson && (
              <SharedLessonContent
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
              />
            )}

            {viewMode === 'quiz' && currentModule?.quiz && (
              <motion.div
                key={`quiz-${currentModule.quiz.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-4xl mx-auto"
              >
                <div className="mb-4">
                  <p className="text-sm text-muted-foreground mb-1">Module Quiz</p>
                  <h2 className="text-xl font-semibold text-foreground">{currentModule.title}</h2>
                </div>
                <SharedQuizComponent quiz={currentModule.quiz} onComplete={handleQuizComplete} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default SharedCourseViewer;

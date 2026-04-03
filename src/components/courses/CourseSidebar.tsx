'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { BookOpen, Clock, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CourseModule as CourseModuleType, Lesson } from '@/types/course';

interface CourseSidebarProps {
  modules: CourseModuleType[];
  currentModuleIndex: number;
  currentLessonIndex: number;
  currentViewMode?: 'lesson' | 'quiz';
  completedLessons: string[];
  completedModules: string[];
  courseTitle: string;
  courseImage?: string;
  onSelectLesson: (moduleIndex: number, lessonIndex: number) => void;
  onSelectQuiz: (moduleIndex: number) => void;
  className?: string;
}

// Helper function to get the first available image from course data
const getFirstAvailableImage = (
  modules: CourseModuleType[],
  courseImage?: string
): string | undefined => {
  if (courseImage) return courseImage;

  for (const courseModule of modules) {
    for (const lesson of courseModule.lessons) {
      if (lesson.images && lesson.images.length > 0) {
        return lesson.images[0].url;
      }
    }
    if (courseModule.images && courseModule.images.length > 0) {
      return courseModule.images[0].url;
    }
  }

  return undefined;
};

interface SidebarModuleProps {
  module: CourseModuleType;
  moduleIndex: number;
  isCurrentModule: boolean;
  currentLessonIndex: number;
  currentViewMode?: 'lesson' | 'quiz';
  completedLessons: string[];
  isModuleCompleted: boolean;
  onSelectLesson: (lessonIndex: number) => void;
  onSelectQuiz: () => void;
}

const SidebarLesson: React.FC<{
  lesson: Lesson;
  lessonIndex: number;
  isActive: boolean;
  isCompleted: boolean;
  onClick: () => void;
}> = ({ lesson, isActive, isCompleted, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left px-5 py-2.5 text-sm transition-all duration-200',
        'hover:bg-muted/50',
        isActive && 'text-brand-orange font-medium',
        !isActive && 'text-foreground/75',
        isCompleted && !isActive && 'text-muted-foreground'
      )}
    >
      <div className="flex items-center gap-2.5">
        {/* Active indicator: filled triangle/play arrow */}
        {isActive ? (
          <span className="text-brand-orange flex-shrink-0" style={{ fontSize: '0.6rem', lineHeight: 1 }}>
            ▶
          </span>
        ) : (
          /* Inactive: small square/bullet */
          <span className="w-2.5 h-2.5 flex-shrink-0 flex items-center justify-center">
            <span className={cn(
              'w-2 h-2 rounded-sm border',
              isCompleted ? 'bg-muted-foreground/30 border-muted-foreground/30' : 'border-muted-foreground/50'
            )} />
          </span>
        )}
        <span className="truncate leading-relaxed text-[13px]">
          {lesson.title}
        </span>
      </div>
    </button>
  );
};

const SidebarModule: React.FC<SidebarModuleProps> = (props) => {
  const {
    module,
    isCurrentModule,
    currentLessonIndex,
    currentViewMode,
    completedLessons,
    isModuleCompleted,
    onSelectLesson,
    onSelectQuiz,
  } = props;
  const [isExpanded, setIsExpanded] = React.useState(isCurrentModule);

  React.useEffect(() => {
    if (isCurrentModule) {
      setIsExpanded(true);
    }
  }, [isCurrentModule]);

  return (
    <div className="border-b border-border/40 last:border-b-0">
      {/* Module Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className={cn(
          'w-full flex items-center justify-between px-5 py-3.5 text-left transition-all duration-200',
          'hover:bg-muted/50',
          isCurrentModule && 'bg-muted/30'
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={cn(
              'text-sm font-semibold truncate leading-tight',
              isCurrentModule ? 'text-foreground' : 'text-foreground/85'
            )}
          >
            {module.title}
          </span>
        </div>
        <ChevronRight
          className={cn(
            'w-4 h-4 text-muted-foreground transition-transform duration-200 flex-shrink-0',
            isExpanded && 'rotate-90'
          )}
        />
      </button>

      {/* Module Lessons */}
      {isExpanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="pb-1"
        >
          {module.lessons.map((lesson, lessonIndex) => (
            <SidebarLesson
              key={lesson.id}
              lesson={lesson}
              lessonIndex={lessonIndex}
              isActive={
                isCurrentModule &&
                currentViewMode === 'lesson' &&
                currentLessonIndex === lessonIndex
              }
              isCompleted={completedLessons.includes(lesson.id)}
              onClick={() => onSelectLesson(lessonIndex)}
            />
          ))}

          {/* Quiz Link */}
          {module.quiz && (
            <button
              onClick={onSelectQuiz}
              className={cn(
                'w-full text-left px-5 py-2.5 text-sm transition-all duration-200',
                'hover:bg-muted/50',
                isCurrentModule && currentViewMode === 'quiz'
                  ? 'text-brand-orange font-medium'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 flex-shrink-0 flex items-center justify-center">
                  <span className="w-2 h-2 rounded-sm border border-muted-foreground/50" />
                </span>
                <span className="text-[13px] leading-relaxed">Quiz</span>
              </div>
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
};

export const CourseSidebar: React.FC<CourseSidebarProps> = ({
  modules,
  currentModuleIndex,
  currentLessonIndex,
  currentViewMode,
  completedLessons,
  completedModules,
  courseTitle,
  courseImage,
  onSelectLesson,
  onSelectQuiz,
  className,
}) => {
  const displayImage = getFirstAvailableImage(modules, courseImage);
  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const estimatedDuration = modules.length * 10;

  return (
    <div className={cn('flex flex-col max-h-full bg-background border border-border p-3 rounded-sm overflow-hidden', className)}>
      {/* Inner card with double border frame effect */}
      <div className="relative flex flex-col bg-background border border-border rounded-sm overflow-hidden h-full">
        {/* Corner circles with tilted dividers */}
        <div className="absolute top-3 left-3 w-2 h-2 rounded-full border border-border bg-card z-10 flex items-center justify-center">
          <div className="w-1 h-[1px] bg-border rotate-[-45deg]"></div>
        </div>
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full border border-border bg-card z-10 flex items-center justify-center">
          <div className="w-1 h-[1px] bg-border rotate-[-45deg]"></div>
        </div>

        {/* Course Header */}
        <div className="flex-shrink-0 p-5 border-b border-border/40">
        {/* Full Width Image */}
        {displayImage && (
          <div className="relative w-full h-32 rounded-md overflow-hidden mb-4">
            <Image
              src={displayImage}
              alt={courseTitle}
              fill
              className="object-cover"
            />
          </div>
        )}

        {/* Course Title */}
        <h2 className="font-semibold text-foreground line-clamp-2 text-base leading-tight mb-3">
          {courseTitle}
        </h2>

        {/* Lessons and Time Info */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-secondary">
          <div className="flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-brand-orange" />
            <span className="font-medium text-brand-orange">{totalLessons} lessons</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-brand-orange" />
            <span className="font-medium text-brand-orange">~{estimatedDuration}mins</span>
          </div>
        </div>

        {/* Contents Label */}
        <div className="mt-4 pt-3 border-t border-border/40">
          <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-[1.5px]">Contents</span>
        </div>
      </div>

      {/* Modules List */}
        <div className="flex-1 overflow-y-auto">
          {modules.map((module, moduleIndex) => (
            <SidebarModule
              key={module.id}
              module={module}
              moduleIndex={moduleIndex}
              isCurrentModule={currentModuleIndex === moduleIndex}
              currentLessonIndex={currentLessonIndex}
              currentViewMode={currentViewMode}
              completedLessons={completedLessons}
              isModuleCompleted={completedModules.includes(module.id)}
              onSelectLesson={(lessonIndex) => onSelectLesson(moduleIndex, lessonIndex)}
              onSelectQuiz={() => onSelectQuiz(moduleIndex)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CourseSidebar;
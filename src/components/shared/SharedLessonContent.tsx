'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, CheckCircle2, Target, Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Lesson as LessonType, CourseModule } from '@/types/course';
import { Button } from '@/components/ui/button';
import MarkdownRenderer from '@/components/markdown/MarkdownRenderer';
import CourseImageGallery from '@/components/courses/CourseImageGallery';

interface SharedLessonContentProps {
  lesson: LessonType;
  module: CourseModule;
  moduleIndex: number;
  lessonIndex: number;
  totalLessons: number;
  isCompleted: boolean;
  onComplete: () => void;
  onPrevious: () => void;
  onNext: () => void;
  hasPrevious: boolean;
  hasNext: boolean;
  isLastLessonBeforeQuiz?: boolean;
  className?: string;
}

export const SharedLessonContent: React.FC<SharedLessonContentProps> = ({
  lesson,
  module,
  lessonIndex,
  totalLessons,
  isCompleted,
  onComplete,
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
  isLastLessonBeforeQuiz = false,
  className,
}) => {
  return (
    <motion.div
      key={lesson.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className={cn('space-y-8 max-w-4xl mx-auto', className)}
    >
      {/* Lesson Header */}
      <div className="space-y-3 pb-4 border-b border-border">
        <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium">
          <span>{module.title}</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-primary">
            Lesson {lessonIndex + 1} of {totalLessons}
          </span>
        </div>
        <h1 className="text-3xl font-bold text-foreground leading-tight">{lesson.title}</h1>
        {lesson.duration && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
            <span>~{lesson.duration} read</span>
          </div>
        )}
      </div>

      {/* Learning Objectives */}
      {lesson.objectives && lesson.objectives.length > 0 && (
        <div className="bg-primary/5 border border-primary/10 rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 text-primary font-semibold">
            <Target className="w-5 h-5" />
            <h2 className="text-lg">Learning Objectives</h2>
          </div>
          <ul className="space-y-2">
            {lesson.objectives.map((objective, index) => (
              <li key={index} className="flex items-start gap-3 text-foreground">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <span>{objective}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Images Gallery (if present) */}
      {lesson.images && lesson.images.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            📷 Visual Resources
          </h3>
          <CourseImageGallery images={lesson.images} />
        </div>
      )}

      {/* Lesson Content */}
      <div className="prose prose-gray prose-lg max-w-none dark:prose-invert">
        <MarkdownRenderer content={lesson.content} />
      </div>

      {/* Key Takeaways */}
      {lesson.keyTakeaways && lesson.keyTakeaways.length > 0 && (
        <div className="bg-muted/50 border border-border rounded-lg p-6 space-y-3">
          <div className="flex items-center gap-2 text-foreground font-semibold">
            <Lightbulb className="w-5 h-5 text-primary" />
            <h2 className="text-lg">Key Takeaways</h2>
          </div>
          <ul className="space-y-2">
            {lesson.keyTakeaways.map((takeaway, index) => (
              <li key={index} className="flex items-start gap-3 text-foreground">
                <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                <span>{takeaway}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Navigation */}
      <div className="pt-8 border-t border-border">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Previous Button */}
          <Button
            variant="outline"
            onClick={onPrevious}
            disabled={!hasPrevious}
            className="gap-2 min-w-30 shadow-sm !bg-black text-white"
            size="lg"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {/* Complete/Completed Button */}
          <Button
            variant={isCompleted ? 'outline' : 'default'}
            onClick={onComplete}
            size="lg"
            className={cn(
              'gap-2 min-w-45 shadow-sm text-secondary-foreground',
              isCompleted && 'text-emerald-600 border-emerald-300 bg-emerald-50 hover:bg-emerald-100'
            )}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Completed
              </>
            ) : (
              'Mark as Complete'
            )}
          </Button>

          {/* Next Button */}
          <Button
            variant={hasNext ? 'default' : 'outline'}
            onClick={onNext}
            disabled={!hasNext}
            className="gap-2 text-secondary-foreground min-w-30 shadow-sm"
            size="lg"
          >
            {isLastLessonBeforeQuiz ? 'Proceed to Quiz' : hasNext ? 'Next Lesson' : 'Finish Module'}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default SharedLessonContent;

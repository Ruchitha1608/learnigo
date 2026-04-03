'use client';

import React from 'react';
import { ChevronDown, BookOpen, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CourseModule } from '@/types/course';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface CourseMobileNavProps {
  modules: CourseModule[];
  currentModuleIndex: number;
  currentLessonIndex: number;
  currentViewMode?: 'lesson' | 'quiz';
  completedLessons: string[];
  onSelectLesson: (moduleIndex: number, lessonIndex: number) => void;
  onSelectQuiz: (moduleIndex: number) => void;
  className?: string;
}

export const CourseMobileNav: React.FC<CourseMobileNavProps> = ({
  modules,
  currentModuleIndex,
  currentLessonIndex,
  currentViewMode,
  completedLessons,
  onSelectLesson,
  onSelectQuiz,
  className,
}) => {
  const currentModule = modules[currentModuleIndex];
  const currentLesson = currentModule?.lessons[currentLessonIndex];
  
  const displayText = currentViewMode === 'quiz' 
    ? `${currentModule?.title} - Quiz`
    : `${currentModule?.title} - ${currentLesson?.title}`;

  return (
    <div className={cn('lg:hidden', className)}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              'w-full justify-between text-left font-normal h-auto py-4 px-5',
              'bg-card border border-border hover:bg-muted/50 transition-all duration-200',
              'rounded-md'
            )}
          >
            <div className="flex flex-col gap-1.5 min-w-0 flex-1">
              <span className="font-jetbrains text-[10px] text-muted-foreground font-semibold uppercase tracking-[1.5px]">
                Current Lesson
              </span>
              <span className="font-poppins text-sm font-semibold text-foreground truncate leading-tight">
                {displayText}
              </span>
            </div>
            <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0 ml-3" />
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent
          align="start"
          className={cn(
            'w-[var(--radix-dropdown-menu-trigger-width)] max-h-[60vh] overflow-y-auto',
            'bg-card border border-border rounded-md p-3'
          )}
        >
          {modules.map((module, moduleIndex) => (
            <DropdownMenuGroup key={module.id} className="mb-3 last:mb-0">
              {/* Module Header */}
              <DropdownMenuLabel className="px-4 py-2.5 bg-muted/30 rounded-md mb-1.5 border-b border-border/40">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-brand-orange shrink-0" />
                  <span className="font-poppins text-sm font-semibold text-foreground leading-tight">
                    {module.title}
                  </span>
                </div>
              </DropdownMenuLabel>

              {/* Lessons */}
              <div className="space-y-1 pl-3">
                {module.lessons.map((lesson, lessonIndex) => {
                  const isActive =
                    moduleIndex === currentModuleIndex &&
                    lessonIndex === currentLessonIndex &&
                    currentViewMode === 'lesson';
                  const isCompleted = completedLessons.includes(lesson.id);

                  return (
                    <DropdownMenuItem
                      key={lesson.id}
                      onClick={() => onSelectLesson(moduleIndex, lessonIndex)}
                      className={cn(
                        'px-4 py-3 rounded-md cursor-pointer',
                        'transition-all duration-200',
                        'hover:bg-muted/50',
                        isActive && 'bg-muted/30 text-brand-orange font-medium',
                        !isActive && 'text-foreground/75',
                        isCompleted && !isActive && 'text-muted-foreground'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        {isCompleted && (
                          <CheckCircle2
                            className={cn(
                              'w-4 h-4 shrink-0',
                              isActive ? 'text-brand-orange' : 'text-brand-orange/60'
                            )}
                          />
                        )}
                        <span className="font-jetbrains truncate leading-relaxed text-[13px]">
                          {lesson.title}
                        </span>
                      </div>
                    </DropdownMenuItem>
                  );
                })}

                {/* Quiz Link */}
                {module.quiz && (
                  <DropdownMenuItem
                    onClick={() => onSelectQuiz(moduleIndex)}
                    className={cn(
                      'px-4 py-3 rounded-md cursor-pointer mt-1',
                      'transition-all duration-200',
                      'hover:bg-muted/50',
                      moduleIndex === currentModuleIndex && currentViewMode === 'quiz'
                        ? 'bg-muted/30 text-brand-orange font-medium'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span className="font-jetbrains text-[13px] font-semibold leading-relaxed">
                      Quiz
                    </span>
                  </DropdownMenuItem>
                )}
              </div>
            </DropdownMenuGroup>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

export default CourseMobileNav;

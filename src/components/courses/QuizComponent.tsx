'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ChevronRight, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Quiz as QuizType, QuizQuestion, QuizAnswerState } from '@/types/course';
import { Button } from '@/components/ui/button';

interface QuizProps {
  quiz: QuizType;
  onComplete?: (score: number, total: number, answers: QuizAnswerState[]) => void;
  className?: string;
}

interface QuizOptionProps {
  option: { id: string; text: string };
  isSelected: boolean;
  isCorrect: boolean | null;
  isAnswered: boolean;
  correctOptionId: string;
  onSelect: () => void;
  disabled: boolean;
  index: number;
}

const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F'];

const QuizOption: React.FC<QuizOptionProps> = ({
  option,
  isSelected,
  isCorrect,
  isAnswered,
  correctOptionId,
  onSelect,
  disabled,
  index,
}) => {
  const isThisCorrect = option.id === correctOptionId;
  
  // Determine the visual state
  const getOptionState = () => {
    if (!isAnswered) {
      return isSelected ? 'selected' : 'default';
    }
    
    if (isSelected) {
      return isCorrect ? 'correct' : 'incorrect';
    }
    
    if (isThisCorrect) {
      return 'show-correct';
    }
    
    return 'disabled';
  };

  const state = getOptionState();

  const stateStyles = {
    default: 'bg-card border-border hover:bg-accent/60 hover:border-primary/40 hover:shadow-md cursor-pointer',
    selected: 'bg-primary/10 border-primary shadow-sm ring-1 ring-primary/20 cursor-pointer',
    correct: 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-md',
    incorrect: 'bg-red-50 border-red-500 text-red-700 shadow-md',
    'show-correct': 'bg-emerald-50 border-emerald-500 text-emerald-700 shadow-sm',
    disabled: 'bg-muted/50 border-border text-muted-foreground',
  };

  const labelStyles = {
    default: 'bg-muted text-muted-foreground',
    selected: 'bg-primary text-primary-foreground',
    correct: 'bg-emerald-500 text-white',
    incorrect: 'bg-red-500 text-white',
    'show-correct': 'bg-emerald-500 text-white',
    disabled: 'bg-muted text-muted-foreground',
  };

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      className={cn(
        'w-full flex items-center gap-4 p-5 rounded-xl border-2 transition-all duration-200 text-left',
        stateStyles[state],
        disabled && 'cursor-not-allowed'
      )}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, type: 'spring', stiffness: 200 }}
      whileHover={!disabled ? { scale: 1.02, y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
    >
      {/* Option Label */}
      <div
        className={cn(
          'w-9 h-9 rounded-lg flex items-center justify-center font-semibold text-sm shrink-0 transition-all duration-200',
          labelStyles[state]
        )}
      >
        {isAnswered && isSelected ? (
          isCorrect ? (
            <Check className="w-4 h-4" />
          ) : (
            <X className="w-4 h-4" />
          )
        ) : isAnswered && isThisCorrect ? (
          <Check className="w-4 h-4" />
        ) : (
          optionLabels[index]
        )}
      </div>

      {/* Option Text */}
      <span className="flex-1 text-sm font-medium leading-relaxed">{option.text}</span>

      {/* Feedback Icon */}
      <AnimatePresence>
        {isAnswered && isSelected && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="flex-shrink-0"
          >
            {isCorrect ? (
              <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
              </div>
            ) : (
              <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center">
                <X className="w-4 h-4 text-white" />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

interface QuizQuestionCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  answerState: QuizAnswerState;
  onAnswer: (optionId: string) => void;
  onNext: () => void;
  isLastQuestion: boolean;
}

const QuizQuestionCard: React.FC<QuizQuestionCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  answerState,
  onAnswer,
  onNext,
  isLastQuestion,
}) => {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ type: 'spring', stiffness: 200 }}
      className="space-y-6"
    >
      {/* Question Header */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-primary/80 uppercase tracking-wider px-3 py-1 bg-primary/10 rounded-full">
            QUIZ
          </span>
          <span className="text-sm text-muted-foreground font-medium">
            {questionNumber} of {totalQuestions}
          </span>
        </div>
        <h3 className="text-xl font-semibold text-foreground leading-relaxed">
          {question.question}
        </h3>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {question.options.map((option, index) => (
          <QuizOption
            key={option.id}
            option={option}
            isSelected={answerState.selectedOptionId === option.id}
            isCorrect={
              answerState.isAnswered && answerState.selectedOptionId === option.id
                ? answerState.isCorrect
                : null
            }
            isAnswered={answerState.isAnswered}
            correctOptionId={question.correctOptionId}
            onSelect={() => !answerState.isAnswered && onAnswer(option.id)}
            disabled={answerState.isAnswered}
            index={index}
          />
        ))}
      </div>

      {/* Explanation (shown after answering) */}
      <AnimatePresence>
        {answerState.isAnswered && question.explanation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                'p-5 rounded-xl border-l-4 shadow-sm',
                answerState.isCorrect
                  ? 'bg-emerald-50/80 border-emerald-500'
                  : 'bg-amber-50/80 border-amber-500'
              )}
            >
              <p className="text-sm text-foreground/80 leading-relaxed">{question.explanation}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next Button */}
      <AnimatePresence>
        {answerState.isAnswered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="flex justify-end"
          >
            <Button
              onClick={onNext}
              className="gap-2 shadow-md   hover:bg-accent border border-border text-white"

              size="lg"
            >
              {isLastQuestion ? 'See Results' : 'Next Question'}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

interface QuizResultsProps {
  score: number;
  total: number;
  onRetry: () => void;
  onContinue?: () => void;
}

const QuizResults: React.FC<QuizResultsProps> = ({
  score,
  total,
  onRetry,
  onContinue,
}) => {
  const percentage = Math.round((score / total) * 100);
  const isPassing = percentage >= 70;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center space-y-5 py-6"
    >
      {/* Score Circle */}
      <div className="relative inline-flex">
        <div
          className={cn(
            'w-32 h-32 rounded-full flex items-center justify-center',
            isPassing ? 'bg-emerald-100' : 'bg-amber-100'
          )}
        >
          <div className="text-center">
            <span
              className={cn(
                'text-4xl font-bold',
                isPassing ? 'text-emerald-600' : 'text-amber-600'
              )}
            >
              {percentage}%
            </span>
            <p className="text-xs text-muted-foreground">
              {score}/{total} correct
            </p>
          </div>
        </div>
      </div>

      {/* Message */}
      <div className="space-y-2">
        <h3 className={cn('text-xl font-semibold', isPassing ? 'text-emerald-600' : 'text-amber-600')}>
          {isPassing ? 'Great job!' : 'Keep practicing!'}
        </h3>
        <p className="text-sm text-muted-foreground max-w-sm mx-auto">
          {isPassing
            ? "You've demonstrated a strong understanding of this topic."
            : "Review the material and try again to improve your score."}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-center gap-3">
        <Button onClick={onRetry} variant="outline" className="gap-2">
          <RotateCcw className="w-4 h-4" />
          Try Again
        </Button>
        {onContinue && (
          <Button onClick={onContinue} className="gap-2 bg-card hover:bg-accent border border-border text-foreground" variant="outline">
            Continue
            <ChevronRight className="w-4 h-4" />
          </Button>
        )}
      </div>
    </motion.div>
  );
};

export const QuizComponent: React.FC<QuizProps> = ({ quiz, onComplete, className }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswerState[]>(
    quiz.questions.map((q) => ({
      questionId: q.id,
      selectedOptionId: null,
      isCorrect: null,
      isAnswered: false,
    }))
  );
  const [showResults, setShowResults] = useState(false);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1;

  const handleAnswer = useCallback(
    (optionId: string) => {
      const isCorrect = optionId === currentQuestion.correctOptionId;

      setAnswers((prev) =>
        prev.map((a, i) =>
          i === currentQuestionIndex
            ? {
                ...a,
                selectedOptionId: optionId,
                isCorrect,
                isAnswered: true,
              }
            : a
        )
      );
    },
    [currentQuestionIndex, currentQuestion.correctOptionId]
  );

  const handleNext = useCallback(() => {
    if (isLastQuestion) {
      const score = answers.filter((a) => a.isCorrect).length;
      setShowResults(true);
      onComplete?.(score, quiz.questions.length, answers);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  }, [isLastQuestion, answers, quiz.questions.length, onComplete]);

  const handleRetry = useCallback(() => {
    setCurrentQuestionIndex(0);
    setAnswers(
      quiz.questions.map((q) => ({
        questionId: q.id,
        selectedOptionId: null,
        isCorrect: null,
        isAnswered: false,
      }))
    );
    setShowResults(false);
  }, [quiz.questions]);

  const score = answers.filter((a) => a.isCorrect).length;
  const completedCount = answers.filter((a) => a.isAnswered).length;
  const remainingCount = quiz.questions.length - completedCount;

  return (
    <div className={cn('bg-card border border-border rounded-2xl p-4 lg:p-6', className)}>
      {/* Progress Header */}
      {!showResults && (
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>
              {completedCount} completed • {remainingCount} remaining
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-1.5">
            <motion.div
              className="bg-primary h-1.5 rounded-full"
              initial={{ width: 0 }}
              animate={{
                width: `${((currentQuestionIndex + (currentAnswer.isAnswered ? 1 : 0)) / quiz.questions.length) * 100}%`,
              }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      )}

      {/* Content */}
      <AnimatePresence mode="wait">
        {showResults ? (
          <QuizResults
            score={score}
            total={quiz.questions.length}
            onRetry={handleRetry}
          />
        ) : (
          <QuizQuestionCard
            question={currentQuestion}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={quiz.questions.length}
            answerState={currentAnswer}
            onAnswer={handleAnswer}
            onNext={handleNext}
            isLastQuestion={isLastQuestion}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizComponent;

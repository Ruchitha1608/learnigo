"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

interface PromptSuggestion {
  text: string;
}

interface PromptSuggestionsProps {
  onSelectPrompt: (prompt: string) => void;
  suggestions?: PromptSuggestion[];
}

const defaultSuggestions: PromptSuggestion[] = [
  {
    text: "Summarize the main benefits of Layer-2 solutions"
  },
  {
    text: "Explain quantum computing in simple terms"
  },
  {
    text: "Compare React vs Vue.js for beginners"
  }
];

// Custom card component that matches your exact design
const PromptCard = ({ 
  children, 
  onClick, 
  className 
}: { 
  children: React.ReactNode; 
  onClick: () => void; 
  className?: string; 
}) => (
  <div
    className={cn(
      "group flex items-center gap-2 px-4 py-3 h-auto text-sm bg-white border-none rounded-2xl cursor-pointer hover:opacity-90 transition-opacity shadow-sm",
      className
    )}
    onClick={onClick}
  >
    {children}
  </div>
);

export const PromptSuggestions = ({ 
  onSelectPrompt, 
  suggestions = defaultSuggestions 
}: PromptSuggestionsProps) => {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { 
      loop: true, 
      align: 'start',
      containScroll: 'trimSnaps',
      dragFree: false,
      slidesToScroll: 1,
      breakpoints: {
        '(min-width: 640px)': {
          align: 'start',
          slidesToScroll: 1,
        },
        '(min-width: 1024px)': {
          align: 'start',
          slidesToScroll: 2,
        },
      },
    },
    [
      Autoplay({
        delay: 3000,
        stopOnInteraction: false,
        stopOnMouseEnter: true,
      })
    ]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  const onInit = useCallback(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onInit();
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
    emblaApi.on('reInit', onInit);
    
    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
      emblaApi.off('reInit', onInit);
    };
  }, [emblaApi, onSelect, onInit]);

  // Calculate visible indicators (max 5 on mobile, all on desktop)
  const visibleIndicators = useMemo(() => {
    const totalSnaps = scrollSnaps.length;
    if (totalSnaps <= 5) return scrollSnaps.map((_, i) => i);
    
    // Show indicators around the selected index
    const start = Math.max(0, Math.min(selectedIndex - 2, totalSnaps - 5));
    return Array.from({ length: 5 }, (_, i) => start + i);
  }, [scrollSnaps, selectedIndex]);

  return (
    <div className="w-full max-w-5xl mx-auto overflow-hidden">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex touch-pan-y">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="shrink-0 w-[calc(100%-16px)] sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-11px)] pl-3 first:pl-0"
            >
              <PromptCard
                onClick={() => onSelectPrompt(suggestion.text)}
                className="w-full h-full"
              >
                <span className=" text-primary text-sm tracking-tight flex-1 text-left line-clamp-2 min-w-0">
                  {suggestion.text}
                </span>
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPrompt(suggestion.text);
                  }}
                  size="prompt-action"
                  className="shrink-0 bg-black hover:bg-black/30 border-none rounded-md!"
                >
                  <ArrowRight className="h-4 w-4 text-white" />
                </Button>
              </PromptCard>
            </div>
          ))}
        </div>
      </div>
      
      {/* Carousel indicators - dynamically show based on scroll snaps */}
     {scrollSnaps.length > 1 && (
        <div className="flex justify-center items-center gap-1.5 mt-4">
          {/* Show ellipsis at start if needed */}
          {visibleIndicators[0] > 0 && (
            <span className="text-primary text-xs px-1">•••</span>
          )}
          
          {visibleIndicators.map((snapIndex) => (
            <button
              key={snapIndex}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                snapIndex === selectedIndex
                  // Active dot: solid brand-orange
                  ? "w-6 bg-primary"
                  // Inactive dots: semi-transparent brand-orange
                  : "w-1.5 bg-primary hover:bg-primary/60"
              )}
              onClick={() => emblaApi?.scrollTo(snapIndex)}
              aria-label={`Go to slide ${snapIndex + 1}`}
            />
          ))}
          
          {/* Show ellipsis at end if needed */}
          {visibleIndicators[visibleIndicators.length - 1] < scrollSnaps.length - 1 && (
            <span className="text-brand-orange/50 text-xs px-1">•••</span>
          )}
        </div>
      )}
    </div>
  );
};

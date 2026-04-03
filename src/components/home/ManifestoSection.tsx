"use client";

import React, { useRef, useState, useEffect, useCallback, memo } from "react";
import { ManifestoContent } from "@/components/manifesto";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";

const SpiralHoles = memo(({ side }: { side: "left" | "right" }) => {
  const holes = Array.from({ length: 45 }, (_, i) => i);
  return (
    <div
      className={`absolute top-6 bottom-6 ${side === "left" ? "left-3 md:left-4" : "right-3 md:right-4"} flex flex-col justify-between`}
      style={{ contain: "layout style paint" }}
    >
      {holes.map((i) => (
        <div
          key={i}
          className="w-3.5 h-3.5 md:w-[17px] md:h-[17px] rounded-full bg-white"
          style={{
            boxShadow:
              "inset 0 2px 4px rgba(0,0,0,0.15), inset 0 1px 2px rgba(0,0,0,0.1)",
          }}
        />
      ))}
    </div>
  );
});
SpiralHoles.displayName = "SpiralHoles";

const IntroVideo = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().catch(() => {
          setIsPlaying(false);
        });
      });
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let animating = true;

    const updateProgress = () => {
      if (!animating || !video) return;
      if (video.duration) {
        const pct = (video.currentTime / video.duration) * 100;
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${pct}%`;
        }
      }
      rafRef.current = requestAnimationFrame(updateProgress);
    };

    if (isPlaying) {
      rafRef.current = requestAnimationFrame(updateProgress);
    }

    return () => {
      animating = false;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isPlaying]);

  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  }, [isMuted]);

  const handleProgressClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (!videoRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      videoRef.current.currentTime = pct * videoRef.current.duration;
    },
    []
  );

  return (
    <div
      className="relative w-full rounded-xl overflow-hidden group cursor-pointer"
      style={{
        boxShadow:
          "0 12px 40px rgba(0,0,0,0.12), 0 4px 12px rgba(0,0,0,0.08)",
        contain: "layout style",
        willChange: "transform",
      }}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        className="w-full aspect-video object-cover bg-black"
        muted={isMuted}
        playsInline
        autoPlay
        preload="auto"
        onEnded={() => setIsPlaying(false)}
        onClick={togglePlay}
      >
        <source src="/manifesto/Generalized-intro-video.mp4" type="video/mp4" />
      </video>

      {!isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center z-10"
          aria-label="Play video"
        >
          <div
            className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/90 flex items-center justify-center transition-transform duration-200 hover:scale-110"
            style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}
          >
            <Play
              className="w-7 h-7 md:w-8 md:h-8 text-black ml-1"
              fill="black"
            />
          </div>
        </button>
      )}

      <div
        className={`absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/60 to-transparent pt-10 pb-3 px-4 transition-opacity duration-300 ${showControls || !isPlaying ? "opacity-100" : "opacity-0"}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="w-full py-2 mb-1 cursor-pointer group/progress"
          onClick={handleProgressClick}
        >
          <div className="w-full h-1 bg-white/30 rounded-full relative">
            <div
              ref={progressBarRef}
              className="h-full bg-white rounded-full relative"
              style={{ width: "0%", transition: "none" }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover/progress:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={togglePlay}
            className="text-white hover:text-white/80 transition-colors"
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5" fill="white" />
            )}
          </button>
          <button
            onClick={toggleMute}
            className="text-white hover:text-white/80 transition-colors"
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export function ManifestoSection() {
  return (
    <div className="w-full" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="w-full max-w-5xl mx-auto pt-20 pb-16 px-4 md:px-8">
        {/* Section Header */}
        <div className="mb-8 space-y-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF8A65]"></span>
            <span className="text-xs font-semibold tracking-widest text-foreground uppercase">
              VISION
            </span>
          </div>
          <h2 className="font-bricolage text-4xl md:text-5xl lg:text-6xl font-medium text-foreground tracking-tight">
            Manifesto
          </h2>
        </div>

        {/* Intro Video */}
        <div className="mb-10 md:mb-14">
          <IntroVideo />
        </div>

        {/* Manifesto Paper */}
        <div className="relative w-full flex justify-center">
          <div
            className="relative w-full max-w-245 rounded-[2px]"
            style={{
              background: "#F5F5F5",
              boxShadow:
                "0 8px 32px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.06)",
              contain: "layout style paint",
            }}
          >
            <SpiralHoles side="left" />
            <SpiralHoles side="right" />

            <div
              className="absolute inset-0 pointer-events-none rounded-[2px] opacity-60"
              style={{
                backgroundImage: "url('/manifesto/mask-group-1.svg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                mixBlendMode: "multiply",
                transform: "translateZ(0)",
              }}
            />

            <div className="relative z-10 px-12 md:px-[70px] py-10 md:py-12">
              <ManifestoContent />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

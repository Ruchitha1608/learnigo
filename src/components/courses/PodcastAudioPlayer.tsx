"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PodcastAudio } from "@/types/course";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface PodcastAudioPlayerProps {
  podcastAudio: PodcastAudio;
  courseImage?: string;
  courseTitle?: string;
  className?: string;
}

export const PodcastAudioPlayer: React.FC<PodcastAudioPlayerProps> = ({
  podcastAudio,
  courseImage,
  courseTitle,
  className,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(podcastAudio.duration);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
      setIsLoading(false);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
    };
  }, []);

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (value: number[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value[0];
    setCurrentTime(value[0]);
  };

  const handleVolumeChange = (value: number[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    const newVolume = value[0];
    audio.volume = newVolume;
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMuted) {
      audio.volume = volume || 0.5;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  };

  const skipForward = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.min(audio.currentTime + 10, duration);
  };

  const skipBackward = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(audio.currentTime - 10, 0);
  };

  // Parse transcript to extract speaker dialogues
  const parseTranscript = () => {
    const lines = podcastAudio.transcript.split("\n\n");
    const dialogues: { speaker: string; text: string }[] = [];

    lines.forEach((line) => {
      // Match pattern "Speaker X: text" or "Speaker X (Name): text"
      const match = line.match(/^(Speaker \d+)(?:\s*\([^)]+\))?:\s*(.+)$/);
      if (match) {
        dialogues.push({
          speaker: match[1],
          text: match[2].trim(),
        });
      }
    });

    return dialogues;
  };

  const dialogues = parseTranscript();

  return (
    <div className={cn("space-y-6", className)}>
      <audio ref={audioRef} src={podcastAudio.url} preload="metadata" />

      {/* Podcast Player Card */}
      <div className="rounded-2xl border border-border/50 overflow-hidden shadow-sm bg-card">
        {/* Banner Image */}
        {courseImage && (
          <div className="relative w-full aspect-[16/5] overflow-hidden">
            <Image
              src={courseImage}
              alt={courseTitle || "Podcast"}
              fill
              className="object-cover"
            />
          </div>
        )}

        <div className="px-5 pt-4 pb-5 space-y-4">
          {/* Course Title */}
          {courseTitle && (
            <p className="text-sm font-medium text-foreground line-clamp-2">
              {courseTitle}
            </p>
          )}

          {/* Centered Playback Controls */}
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={skipBackward}
              disabled={isLoading}
              className="h-9 w-9 hover:bg-accent/40 rounded-full disabled:opacity-50"
              title="Skip backward 10s"
            >
              <SkipBack className="w-4 h-4" />
            </Button>

            <button
              onClick={togglePlayPause}
              disabled={isLoading}
              className="w-11 h-11 bg-foreground rounded-full flex items-center justify-center shrink-0 shadow-sm hover:opacity-80 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 text-background fill-current" />
              ) : (
                <Play className="w-5 h-5 text-background fill-current ml-0.5" />
              )}
            </button>

            <Button
              variant="ghost"
              size="icon"
              onClick={skipForward}
              disabled={isLoading}
              className="h-9 w-9 hover:bg-accent/40 rounded-full disabled:opacity-50"
              title="Skip forward 10s"
            >
              <SkipForward className="w-4 h-4" />
            </Button>
          </div>

          {/* Progress Bar with Time */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-muted-foreground tabular-nums w-10 text-left">
                {formatTime(currentTime)}
              </span>
              <div className="flex-1 relative py-1">
                <Slider
                  value={[currentTime]}
                  max={duration}
                  step={0.1}
                  onValueChange={handleSeek}
                  disabled={isLoading}
                  className="cursor-pointer

    /* remaining track */
    [&_[data-orientation=horizontal]]:bg-border
    [&_[data-orientation=horizontal]]:h-1

    /* completed portion (range) */
    [&_[data-orientation=horizontal]>span]:bg-foreground
    [&_[data-orientation=horizontal]>span]:h-1

    /* thumb (ball) */
    [&_[role=slider]]:h-3
    [&_[role=slider]]:w-3
    [&_[role=slider]]:bg-foreground
    [&_[role=slider]]:border-foreground
    [&_[role=slider]]:ring-0"
                />
              </div>
              <span className="text-xs font-medium text-muted-foreground tabular-nums w-10 text-right">
                {formatTime(duration)}
              </span>
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center justify-end gap-2 pt-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleMute}
              className="h-8 w-8 shrink-0 hover:bg-accent/40 rounded-lg"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </Button>
            <div className="w-24">
              <Slider
                value={[isMuted ? 0 : volume]}
                max={1}
                step={0.01}
                onValueChange={handleVolumeChange}
                className="cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Transcript Section */}
      <div className="space-y-6 border-t border-border pt-8">
        {/* Transcript Header */}
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full border-2 border-foreground flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-foreground" />
          </div>
          <span className="text-base font-medium text-foreground">
            Transcript
          </span>
        </div>

        {/* Transcript Content */}
        <div className="space-y-6">
          {dialogues.map((dialogue, index) => (
            <div key={index} className="space-y-2">
              <h3 className="text-base font-bold text-foreground">
                {dialogue.speaker}
              </h3>
              <p className="text-base text-foreground leading-relaxed">
                {dialogue.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PodcastAudioPlayer;

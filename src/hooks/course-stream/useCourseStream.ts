import { useState, useCallback, useRef } from "react";
import { streamCourseGeneration } from "@/service-apis/course-api";
import {
  CourseGenerateRequest,
  CourseStreamEvent,
  CourseStreamingState,
  Course,
  AgentStartEventData,
  StepEventData,
  ResearchProgressEventData,
  StructureProgressEventData,
  AudioProgressEventData,
  CourseStructureGeneratedEventData,
  CourseErrorEventData,
  MastraFinalResponseEventData,
} from "@/types/course";
import { useInvalidateAllQueries } from "@/lib/revalidation";
import { toast } from "sonner";
import { convertAPICourseStructureToCourse } from "@/utils/course-converter";

const initialStreamState: CourseStreamingState = {
  isStreaming: false,
  error: null,
  currentStep: null,
  currentStepNumber: 0,
  totalSteps: 4, // Research, Structure, Images, Podcast
  progress: 0,
  progressMessage: null,
  course: null,
  sessionId: null,
  sources: [],
  metrics: null,
};

export const useCourseStream = (
  onStreamComplete?: (sessionId: string, course: Course) => void,
  onSessionCreated?: (sessionId: string) => void,
  walletAddress?: string
) => {
  const hasStartedStream = useRef(false);
  const sessionIdRef = useRef<string | null>(null);
  const { invalidateAllPaymentQueries } = useInvalidateAllQueries();

  const [streamState, setStreamState] =
    useState<CourseStreamingState>(initialStreamState);

  const handleStreamEvent = useCallback(
    (event: CourseStreamEvent) => {
      switch (event.type) {
        case "mastra_agent_start": {
          const data = event.data as AgentStartEventData;
          const sessionId = data.sessionId || null;

          setStreamState((prev) => ({
            ...prev,
            currentStep: "Research",
            currentStepNumber: 1,
            progress: 5,
            progressMessage: `Starting course generation...`,
            sessionId: sessionId || prev.sessionId,
          }));

          if (sessionId) {
            sessionIdRef.current = sessionId;
            onSessionCreated?.(sessionId);
          }
          break;
        }

        case "step_start": {
          const data = event.data as StepEventData;
          const stepName = data.name;
          const stepNumber = data.step;
          const sessionId = data.sessionId || null;

          let progressBase = 0;
          let message = "";

          switch (stepName) {
            case "Research":
              progressBase = 5;
              message = "Researching topic...";
              break;
            case "Structure":
              progressBase = 35;
              message = "Designing course structure...";
              break;
            case "Images":
              progressBase = 70;
              message = "Fetching educational images...";
              break;
            case "Podcast":
              progressBase = 85;
              message = "Generating podcast audio...";
              break;
          }

          setStreamState((prev) => ({
            ...prev,
            currentStep: stepName,
            currentStepNumber: stepNumber,
            progress: progressBase,
            progressMessage: message,
            sessionId: sessionId || prev.sessionId,
          }));

          if (sessionId && !sessionIdRef.current) {
            sessionIdRef.current = sessionId;
            onSessionCreated?.(sessionId);
          }
          break;
        }

        case "step_complete": {
          const data = event.data as StepEventData;
          const stepName = data.name;

          let progress = 0;
          let message = "";

          switch (stepName) {
            case "Research":
              progress = 30;
              message = "Research complete";
              break;
            case "Structure":
              progress = 65;
              message = "Course structure ready";
              break;
            case "Images":
              progress = 82;
              message = "Images fetched";
              break;
            case "Podcast":
              progress = 95;
              message = "Podcast generated";
              break;
          }

          setStreamState((prev) => ({
            ...prev,
            progress,
            progressMessage: message,
          }));
          break;
        }

        case "research_progress": {
          const data = event.data as ResearchProgressEventData;
          const progressValue = Math.min(5 + (data.progress / 100) * 30, 35); // 5-35% range

          setStreamState((prev) => ({
            ...prev,
            progress: progressValue,
            progressMessage: data.message,
            sources:
              data.sourcesRead !== undefined
                ? prev.sources.length < (data.sourcesTotal || 0)
                  ? prev.sources
                  : prev.sources
                : prev.sources,
          }));
          break;
        }

        case "structure_progress": {
          const data = event.data as StructureProgressEventData;
          const progressValue = Math.min(35 + (data.progress / 100) * 30, 65); // 35-65% range

          setStreamState((prev) => ({
            ...prev,
            progress: progressValue,
            progressMessage: data.message,
          }));
          break;
        }

        case "audio_progress": {
          const data = event.data as AudioProgressEventData;
          const progressValue = Math.min(85 + (data.progress / 100) * 10, 95); // 85-95% range

          setStreamState((prev) => ({
            ...prev,
            progress: progressValue,
            progressMessage: data.message,
          }));
          break;
        }

        case "course_structure_generated": {
          const data = event.data as CourseStructureGeneratedEventData;

          setStreamState((prev) => ({
            ...prev,
            progress: 70,
            progressMessage: `Course "${data.title}" with ${data.modulesCount} modules created`,
          }));
          break;
        }

        case "course_images_fetched": {
          setStreamState((prev) => ({
            ...prev,
            progress: 85,
            progressMessage: "Images integrated successfully",
          }));
          break;
        }

        case "mastra_final_response": {
          // The server sends courseStructure (APICourseStructure), not a Course object directly
          // We need to convert it to our frontend Course type
          const data = event.data as MastraFinalResponseEventData;
          const sessionId = data.sessionId || sessionIdRef.current;

          // Convert the API course structure to our Course type
          let course: Course | null = null;
          if (data.courseStructure) {
            course = convertAPICourseStructureToCourse(
              data.courseStructure,
              sessionId || undefined,
              data.podcastAudio
            );
          }

          setStreamState((prev) => ({
            ...prev,
            isStreaming: false,
            progress: 100,
            progressMessage: "Course generation complete!",
            course: course,
            sources: prev.sources,
            metrics: data.courseMetadata
              ? {
                  researchTime: undefined,
                  structureTime: undefined,
                  totalTime: data.courseMetadata.duration,
                  sourcesFound: undefined,
                }
              : null,
            sessionId: sessionId,
          }));

          if (sessionId && course) {
            onStreamComplete?.(sessionId, course);
          }

          toast.success("Course generation completed successfully!");

          // Invalidate payment queries to refresh credits
          if (walletAddress) {
            invalidateAllPaymentQueries({ walletAddress });
          }
          break;
        }

        case "mastra_error": {
          const data = event.data as CourseErrorEventData;

          setStreamState((prev) => ({
            ...prev,
            isStreaming: false,
            error: data.error || "An error occurred during course generation",
          }));

          toast.error("Course generation failed", {
            description: data.error,
          });
          break;
        }

        case "mastra_complete": {
          setStreamState((prev) => ({
            ...prev,
            isStreaming: false,
            progress: 100,
          }));
          break;
        }

        default:
          // Handle unknown event types gracefully
          //console.log("Unknown course stream event:", event.type);
          break;
      }
    },
    [
      onStreamComplete,
      onSessionCreated,
      walletAddress,
      invalidateAllPaymentQueries,
    ]
  );

  const startStreaming = useCallback(
    async (
      request: CourseGenerateRequest,
      fetchSessionCallback?: (sessionId: string) => void
    ) => {
      // Prevent duplicate streams
      if (hasStartedStream.current) {
        return;
      }

      hasStartedStream.current = true;
      sessionIdRef.current = null;

      // Reset state and start streaming
      setStreamState({
        ...initialStreamState,
        isStreaming: true,
        progressMessage: "Initializing course generation...",
      });

      try {
        await streamCourseGeneration(
          request,
          (event) => {
            handleStreamEvent(event);

            // Call fetch session callback when session is created
            if (
              event.type === "mastra_agent_start" &&
              (event.data as AgentStartEventData).sessionId
            ) {
              const sessionId = (event.data as AgentStartEventData).sessionId;
              if (sessionId) {
                fetchSessionCallback?.(sessionId);
              }
            }
          },
          (error) => {
            setStreamState((prev) => ({
              ...prev,
              isStreaming: false,
              error,
            }));
            hasStartedStream.current = false;
          },
          () => {
            setStreamState((prev) => ({
              ...prev,
              isStreaming: false,
              progress: prev.course ? 100 : prev.progress,
            }));
            hasStartedStream.current = false;
          }
        );
      } catch (error) {
        setStreamState((prev) => ({
          ...prev,
          isStreaming: false,
          error: error instanceof Error ? error.message : "Unknown error",
        }));
        hasStartedStream.current = false;
      }
    },
    [handleStreamEvent]
  );

  const resetStream = useCallback(() => {
    hasStartedStream.current = false;
    sessionIdRef.current = null;
    setStreamState(initialStreamState);
  }, []);

  return {
    streamState,
    startStreaming,
    resetStream,
  };
};

export type { CourseStreamingState };

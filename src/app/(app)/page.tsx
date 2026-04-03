"use client";
import React, { useState, useCallback, useEffect, useRef } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  ChatInput,
  ShareDialog,
  PromptSuggestions,
  Footer,
} from "@/components/shared";
import {
  CourseGenerateRequest,
  Course,
  CourseProgress,
  CourseMetadata,
  APICourseStructure,
  MastraFinalResponseEventData,
} from "@/types/course";
import { useCourseStream } from "@/hooks/course-stream";
import { CourseViewer, CourseStreamingProgress } from "@/components/courses";
import {
  ProcessingLoader,
  CourseSessionSkeletonLoader,
} from "@/components/loaders";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import { useQueryClient } from "@tanstack/react-query";
import useBookmarkSession from "@/hooks/tanstack/chat-sessions/useBookmarkSession";
import useUnbookmarkSession from "@/hooks/tanstack/chat-sessions/useUnbookmarkSession";
import useDeleteChatSession from "@/hooks/tanstack/chat-sessions/useDeleteChatSession";
import useUpdateChatSession from "@/hooks/tanstack/chat-sessions/useUpdateChatSession";
import { getChatSessionDetailsApi } from "@/service-apis/chat-sessions-api";
import { toast } from "sonner";
import {
  extractCourseFromMessage,
  findCompletedCourseMessage,
} from "@/utils/course-session";
import { ChatSessionWithMessages } from "@/types/chat-sessions";
import { DeleteChatSessionDialog } from "@/components/sidebar/DeleteChatSessionDialog";
import { useSessionPolling } from "@/hooks/useSessionPolling";
import { EditTitleDialog } from "@/components/sidebar/EditTitleDialog";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAtom } from "jotai";
import { useRouter } from "next/navigation";
import { subscriptionTierAtom, resetCourseStreamAtom, isCourseActiveAtom } from "@/atom";
import {
  hasEnoughCredits,
  getInsufficientCreditsMessage,
} from "@/constant/credits";
import useGetUserCredits from "@/hooks/tanstack/user/useGetUserCredits";
import useGetCurrentPlan from "@/hooks/tanstack/payments/useGetCurrentPlan";
import { useInvalidateAllQueries } from "@/lib/revalidation";
import { PaymentPlan } from "@/types/payment";
import { Header } from "@/components/header/header";
import type { ExportFormat } from "@/utils/export-course";
import { PROCESSOR_CREDITS } from "@/constant/credits";
import { POPULAR_COURSES } from "@/constant/courses";
import { ManifestoSection } from "@/components/home/ManifestoSection";
import { PricingSection } from "@/components/home/PricingSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";

export default function Home() {
  const { address: walletAddress, isConnected } = useWalletConnection();
  const router = useRouter();

  const queryClient = useQueryClient();
  const { data: currentPlan } = useGetCurrentPlan(walletAddress);
  const [subscriptionTier] = useAtom(subscriptionTierAtom);
  const [resetCourseStreamSignal] = useAtom(resetCourseStreamAtom);
  const [, setIsCourseActiveAtom] = useAtom(isCourseActiveAtom);
  const { data: balance } = useGetUserCredits(walletAddress, "total");
  const availableCredits = balance?.credits ?? 0;
  const { invalidateAllPaymentQueries } = useInvalidateAllQueries();
  const searchParams = useSearchParams();

  const [isCourseActive, setIsCourseActive] = useState(false);
  const [currentQuery, setCurrentQuery] = useState("");
  const [currentProcessor, setCurrentProcessor] =
    useState<CourseGenerateRequest["processor"]>("lite");
  const [generatedCourse, setGeneratedCourse] = useState<Course | null>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoadingSession, setIsLoadingSession] = useState(false);
  const [loadedSessionId, setLoadedSessionId] = useState<string | null>(null);
  const [isNavigatingBack, setIsNavigatingBack] = useState(false);
  const [pollingSessionId, setPollingSessionId] = useState<string | null>(null);
  const [isShared, setIsShared] = useState(false);
  const [shareUrl, setShareUrl] = useState<string>("");
  const [sessionStatus, setSessionStatus] = useState<
    "ACTIVE" | "INACTIVE" | "COMPLETED" | "FAILED" | null
  >(null);

  const creatingSessionIdRef = useRef<string | null>(null);
  const isStreamActiveRef = useRef<boolean>(false);
  const loadedSessionIdRef = useRef<string | null>(null);
  const isResettingRef = useRef<boolean>(false);

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [editedTitle, setEditedTitle] = useState("");
  const [customTitle, setCustomTitle] = useState("");

  const sessionPolling = useSessionPolling({
    sessionId: pollingSessionId,
    enabled: !!pollingSessionId,
    onSessionComplete: (session: ChatSessionWithMessages, course: Course) => {
      setGeneratedCourse(course);
      setCustomTitle(session.title || "");
      setIsBookmarked(session.isBookmarked || false);
      setIsShared(session.isShared || false);
      setShareUrl(session.shareUrl || "");
      setIsCourseActive(true);
      setSessionStatus(session.status);

      loadedSessionIdRef.current = session.sessionId;
      setLoadedSessionId(session.sessionId);

      if (typeof window !== "undefined" && session.sessionId) {
        const currentUrl = new URL(window.location.href);
        const urlSessionId = currentUrl.searchParams.get("session");
        if (urlSessionId !== session.sessionId) {
          window.history.replaceState(
            null,
            "",
            `/?session=${session.sessionId}`,
          );
        }
      }

      if (walletAddress) {
        queryClient.invalidateQueries({
          queryKey: ["chat-sessions", walletAddress],
        });
      }

      setPollingSessionId(null);

      toast.success("Course generation completed!", {
        description: "Your course is now ready to view.",
      });
    },
    onError: (error: string) => {
      console.error("Session polling error:", error);
      setPollingSessionId(null);
      toast.error("Course generation failed", {
        description: error,
      });
    },
  });

  const { streamState, startStreaming, resetStream } = useCourseStream(
    (sessionId, course) => {
      if (!isStreamActiveRef.current) return;

      setGeneratedCourse(course);

      if (walletAddress) {
        queryClient.invalidateQueries({
          queryKey: ["chat-sessions", walletAddress],
        });
        invalidateAllPaymentQueries({ walletAddress });
      }

      loadedSessionIdRef.current = sessionId;
      setLoadedSessionId(sessionId);
      creatingSessionIdRef.current = null;
      isStreamActiveRef.current = false;
    },
    (sessionId) => {
      if (!isStreamActiveRef.current) return;

      creatingSessionIdRef.current = sessionId;

      if (typeof window !== "undefined" && sessionId) {
        window.history.replaceState(null, "", `/?session=${sessionId}`);
      }

      loadedSessionIdRef.current = sessionId;
      setLoadedSessionId(sessionId);

      if (walletAddress) {
        queryClient.invalidateQueries({
          queryKey: ["chat-sessions", walletAddress],
        });
      }
    },
    walletAddress,
  );

  useEffect(() => {
    if (isResettingRef.current) return;

    const sessionId = searchParams.get("session");

    if (sessionId && creatingSessionIdRef.current === sessionId) return;

    if (streamState.isStreaming) {
      if (!streamState.sessionId && !sessionId && !creatingSessionIdRef.current)
        return;
      if (sessionId && sessionId === streamState.sessionId) return;
      if (
        creatingSessionIdRef.current &&
        (!sessionId || sessionId === creatingSessionIdRef.current)
      )
        return;

      if (
        sessionId &&
        sessionId !== streamState.sessionId &&
        sessionId !== creatingSessionIdRef.current
      ) {
        creatingSessionIdRef.current = null;
        isStreamActiveRef.current = false;
        resetStream();
        setIsCourseActive(false);
        setGeneratedCourse(null);
        loadedSessionIdRef.current = null;
        setLoadedSessionId(null);
      } else {
        return;
      }
    }

    if (
      !sessionId ||
      sessionId === loadedSessionIdRef.current ||
      isNavigatingBack
    )
      return;

    const loadSession = async () => {
      setIsLoadingSession(true);
      try {
        const sessionDetails: ChatSessionWithMessages =
          await getChatSessionDetailsApi(sessionId);

        if (sessionDetails.status === "ACTIVE") {
          const assistantMessage = findCompletedCourseMessage(
            sessionDetails.messages || [],
          );
          const courseData = assistantMessage
            ? extractCourseFromMessage(assistantMessage, sessionId)
            : null;

          if (courseData) {
            setGeneratedCourse(courseData);
            setCurrentQuery(sessionDetails.title || "Loaded Course");
            setCustomTitle(sessionDetails.title || "");
            setIsBookmarked(sessionDetails.isBookmarked || false);
            setIsShared(sessionDetails.isShared || false);
            setShareUrl(sessionDetails.shareUrl || "");
            setSessionStatus(sessionDetails.status);
            loadedSessionIdRef.current = sessionId;
            setLoadedSessionId(sessionId);
            setIsCourseActive(true);
          } else {
            setCurrentQuery(sessionDetails.title || "Course Generation");
            setCustomTitle(sessionDetails.title || "");
            setSessionStatus(sessionDetails.status);
            loadedSessionIdRef.current = sessionId;
            setLoadedSessionId(sessionId);
            setIsCourseActive(true);
            setPollingSessionId(sessionId);

            toast.info("Course is being generated", {
              description:
                "Please wait while we complete your course. You can continue using the app.",
              duration: 5000,
            });
          }
        } else if (sessionDetails.status === "COMPLETED") {
          setSessionStatus(sessionDetails.status);
          const assistantMessage = findCompletedCourseMessage(
            sessionDetails.messages || [],
          );

          if (assistantMessage) {
            const courseData = extractCourseFromMessage(
              assistantMessage,
              sessionId,
            );
            if (courseData) {
              setGeneratedCourse(courseData);
              setCurrentQuery(sessionDetails.title || "Loaded Course");
              setCustomTitle(sessionDetails.title || "");
              setIsBookmarked(sessionDetails.isBookmarked || false);
              setIsShared(sessionDetails.isShared || false);
              setShareUrl(sessionDetails.shareUrl || "");
              loadedSessionIdRef.current = sessionId;
              setLoadedSessionId(sessionId);
              setIsCourseActive(true);
            } else {
              toast.error("Could not load course data from session");
            }
          } else {
            toast.error("Session does not contain a completed course");
          }
        } else if (sessionDetails.status === "FAILED") {
          toast.error("Course generation failed");
        } else {
          toast.error("Session is not available");
        }
      } catch (error) {
        console.error("Failed to load session:", error);
        toast.error("Failed to load course session");
      } finally {
        setIsLoadingSession(false);
      }
    };

    loadSession();
  }, [
    searchParams,
    loadedSessionId,
    streamState.isStreaming,
    generatedCourse,
    streamState.sessionId,
    isNavigatingBack,
    resetStream,
  ]);

  useEffect(() => {
    setIsCourseActiveAtom(isCourseActive);
  }, [isCourseActive, setIsCourseActiveAtom]);

  useEffect(() => {
    const sessionId = searchParams.get("session");
    if (
      !sessionId &&
      (loadedSessionId || isCourseActive) &&
      !streamState.isStreaming
    ) {
      setIsCourseActive(false);
      setCurrentQuery("");
      setCustomTitle("");
      setGeneratedCourse(null);
      setIsBookmarked(false);
      setIsShared(false);
      setShareUrl("");
      loadedSessionIdRef.current = null;
      setLoadedSessionId(null);
      setPollingSessionId(null);
      resetStream();
    }
  }, [
    searchParams,
    loadedSessionId,
    isCourseActive,
    resetStream,
    streamState.isStreaming,
  ]);

  useEffect(() => {
    if (resetCourseStreamSignal > 0) {
      isResettingRef.current = true;
      if (typeof window !== "undefined")
        window.history.replaceState(null, "", "/");
      creatingSessionIdRef.current = null;
      isStreamActiveRef.current = false;
      setIsCourseActive(false);
      setCurrentQuery("");
      setCustomTitle("");
      setGeneratedCourse(null);
      setIsBookmarked(false);
      setIsShared(false);
      setShareUrl("");
      loadedSessionIdRef.current = null;
      setLoadedSessionId(null);
      setPollingSessionId(null);
      resetStream();
      setTimeout(() => {
        isResettingRef.current = false;
      }, 50);
    }
  }, [resetCourseStreamSignal, resetStream]);

  const bookmarkMutation = useBookmarkSession({
    walletAddress,
    onSuccess: () => setIsBookmarked(true),
  });
  const unbookmarkMutation = useUnbookmarkSession({
    walletAddress,
    onSuccess: () => setIsBookmarked(false),
  });
  const deleteMutation = useDeleteChatSession({
    walletAddress,
    onSuccess: () => {
      toast.success("Course deleted successfully!");
      setShowDeleteDialog(false);
      handleBack();
    },
  });
  const updateMutation = useUpdateChatSession({
    walletAddress,
    onSuccess: () => {
      toast.success("Title updated successfully!");
      setShowEditDialog(false);
      setCustomTitle(editedTitle.trim());
    },
  });

  const handleSubmit = useCallback(
    (message: string, selectedModel?: string) => {
      if (!message.trim()) return;

      if (!walletAddress) {
        router.push("/login");
        toast.error("Wallet Not Connected", {
          description: "Please connect your wallet first to create a course.",
          duration: 5000,
        });
        return;
      }

      const processor = (
        selectedModel || "lite"
      ).toLowerCase() as CourseGenerateRequest["processor"];

      // Check if core processor is allowed (not on FREE plan)
      if (processor === "core" && currentPlan === PaymentPlan.FREE) {
        toast.error("Upgrade Required", {
          description: "Core processor is not available on the FREE plan. Please upgrade to access this feature.",
          duration: 5000,
        });
        return;
      }

      if (!hasEnoughCredits(availableCredits, processor)) {
        toast.error("Insufficient Credits", {
          description: getInsufficientCreditsMessage(
            processor,
            availableCredits,
          ),
          duration: 5000,
        });
        return;
      }

      creatingSessionIdRef.current = null;
      isStreamActiveRef.current = true;

      setCurrentQuery(message.trim());
      setCurrentProcessor(processor);
      setIsCourseActive(true);
      setGeneratedCourse(null);

      const request: CourseGenerateRequest = {
        message: message.trim(),
        processor,
      };

      startStreaming(request, () => {
        if (walletAddress) {
          queryClient.invalidateQueries({
            queryKey: ["chat-sessions", walletAddress],
          });
        }
      });
    },
    [walletAddress, availableCredits, queryClient, startStreaming, router],
  );

  const handlePromptSelect = useCallback(
    (prompt: string) => handleSubmit(prompt, "lite"),
    [handleSubmit],
  );

  const handleBack = useCallback(() => {
    setIsNavigatingBack(true);
    isResettingRef.current = true;
    creatingSessionIdRef.current = null;
    isStreamActiveRef.current = false;
    setIsCourseActive(false);
    setCurrentQuery("");
    setCustomTitle("");
    setGeneratedCourse(null);
    setIsBookmarked(false);
    setIsShared(false);
    setShareUrl("");
    setSessionStatus(null);
    loadedSessionIdRef.current = null;
    setLoadedSessionId(null);
    setPollingSessionId(null);
    resetStream();
    window.history.replaceState(null, "", "/");
    setTimeout(() => {
      setIsNavigatingBack(false);
      isResettingRef.current = false;
    }, 100);
  }, [resetStream]);

  const handleEditTitle = useCallback(() => {
    setEditedTitle(
      customTitle || generatedCourse?.title || currentQuery || "Course Session",
    );
    setShowEditDialog(true);
  }, [customTitle, generatedCourse?.title, currentQuery]);

  const handleDelete = useCallback(() => setShowDeleteDialog(true), []);
  const handleShare = useCallback(() => setShowShareDialog(true), []);
  const handleShareDialogClose = useCallback(
    () => setShowShareDialog(false),
    [],
  );

  const handleBookmark = useCallback(() => {
    const sessionId = streamState.sessionId || loadedSessionId;
    if (!sessionId) {
      toast.error("Session not yet available for bookmarking");
      return;
    }
    if (isBookmarked) unbookmarkMutation.mutate(sessionId);
    else bookmarkMutation.mutate(sessionId);
  }, [
    streamState.sessionId,
    loadedSessionId,
    isBookmarked,
    unbookmarkMutation,
    bookmarkMutation,
  ]);

  const confirmEditTitle = useCallback(() => {
    const sessionId = streamState.sessionId || loadedSessionId;
    if (!sessionId || !editedTitle.trim()) {
      toast.error("Please enter a valid title");
      return;
    }
    updateMutation.mutate({ sessionId, data: { title: editedTitle.trim() } });
  }, [streamState.sessionId, loadedSessionId, editedTitle, updateMutation]);

  const confirmDelete = useCallback(() => {
    const sessionId = streamState.sessionId || loadedSessionId;
    if (sessionId) deleteMutation.mutate(sessionId);
  }, [streamState.sessionId, loadedSessionId, deleteMutation]);

  const handleCourseProgressUpdate = useCallback(
    (progress: CourseProgress) => {},
    [],
  );

  const handleExport = useCallback(
    async (format: ExportFormat) => {
      if (!generatedCourse && !streamState.course) {
        toast.error("No course available to export");
        return;
      }

      const courseData = generatedCourse || streamState.course;
      if (!courseData) return;

      try {
        let courseMarkdown = "";
        let courseMetadata: CourseMetadata | null = null;
        let courseStructure: APICourseStructure | null = null;

        const sessionId = streamState.sessionId || loadedSessionId;
        if (sessionId) {
          try {
            const sessionDetails: ChatSessionWithMessages =
              await getChatSessionDetailsApi(sessionId);
            const assistantMessage = findCompletedCourseMessage(
              sessionDetails.messages || [],
            );

            if (assistantMessage) {
              if (assistantMessage.responseData) {
                const responseData = assistantMessage.responseData as Record<
                  string,
                  unknown
                >;
                courseMarkdown = (responseData.answer as string) || "";
                courseMetadata =
                  (responseData.courseMetadata as CourseMetadata) || null;
                courseStructure =
                  (responseData.courseStructure as APICourseStructure) || null;
              }

              if (!courseMarkdown && assistantMessage.streamingEvents) {
                const finalResponseEvent =
                  assistantMessage.streamingEvents.find(
                    (event) => event.type === "mastra_final_response",
                  );
                if (finalResponseEvent?.data) {
                  const eventData =
                    finalResponseEvent.data as MastraFinalResponseEventData;
                  courseMarkdown = eventData.answer || "";
                  courseMetadata = eventData.courseMetadata;
                  courseStructure = eventData.courseStructure;
                }
              }
            }
          } catch (error) {
            console.warn("Could not load full session details:", error);
          }
        }

        if (!courseMarkdown && courseData) {
          courseMarkdown = `# ${courseData.title}\n\n`;
          courseData.modules.forEach((module, idx) => {
            courseMarkdown += `## Module ${idx + 1}: ${module.title}\n\n`;
            module.lessons.forEach((lesson, lessonIdx) => {
              courseMarkdown += `### Lesson ${lessonIdx + 1}: ${lesson.title}\n\n`;
              courseMarkdown += `${lesson.content}\n\n`;
            });
          });
        }

        const toastId = toast.loading(
          `Exporting course as ${format.toUpperCase()}...`,
        );

        const { exportCourseData } = await import("@/utils/export-course");
        await exportCourseData(format, {
          title: customTitle || courseData.title || currentQuery || "Course",
          query: currentQuery,
          processor: currentProcessor || "lite",
          answer: courseMarkdown,
          courseMetadata: courseMetadata || undefined,
          courseStructure: courseStructure
            ? {
                title: courseStructure.title,
                modules: courseStructure.modules.map((m) => ({
                  title: m.title,
                  lessons: m.lessons,
                  duration: m.duration,
                  moduleNumber: m.moduleNumber,
                  description: m.description,
                })),
                overview: {
                  level: courseStructure.overview.level,
                  duration: courseStructure.overview.duration,
                  prerequisites: courseStructure.overview.prerequisites || [],
                },
              }
            : undefined,
          timestamp: new Date().toISOString(),
        });

        toast.dismiss(toastId);
        toast.success(
          `Course exported as ${format.toUpperCase()} successfully!`,
        );
      } catch (error) {
        console.error("Export failed:", error);
        toast.dismiss();
        toast.error(`Failed to export course as ${format.toUpperCase()}`);
      }
    },
    [
      generatedCourse,
      streamState.course,
      streamState.sessionId,
      loadedSessionId,
      customTitle,
      currentQuery,
      currentProcessor,
    ],
  );

  const isLoading = streamState.isStreaming;
  const error = streamState.error;
  const actualSessionId = streamState.sessionId || loadedSessionId;
  const displayTitle =
    customTitle ||
    generatedCourse?.title ||
    streamState.course?.title ||
    currentQuery ||
    "Course Session";
  const displayProcessor = currentProcessor || "lite";
  const courseToDisplay = generatedCourse || streamState.course;

  if (isLoadingSession) return <CourseSessionSkeletonLoader />;

  if (!isCourseActive) {
    return (
      <div className="flex-1 flex flex-col relative min-h-screen overflow-x-hidden">
        {/* Hero Section */}
        <div
          className="bg-background"
          style={{
            backgroundImage: 'url("/dashboard/bg-dash.svg")',
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="w-full max-w-200 mx-auto space-y-10 relative z-10 px-6 py-16">
            <div className="flex gap-2 items-center">
              <span className="rounded-full h-3 w-3 bg-brand-orange"></span>
              <span className="text-foreground font-semibold text-md uppercase tracking-wider">
                LEARN
              </span>
            </div>

            <div className="text-left space-y-6">
              <h1 className="font-bricolage font-medium text-3xl sm:text-4xl md:text-5xl lg:text-[52px] xl:text-[64px] text-foreground leading-[1.05] tracking-[-0.01em]">
                <span className="text-brand-orange">Generalized AI</span> powered
                learning platform
              </h1>
              <p className="font-jetbrains text-base sm:text-lg md:text-xl lg:text-2xl text-text-tertiary tracking-[0.01em] max-w-200 leading-[1.3]">
                Type in a topic you want to learn — French, quantum computing,
                music theory, or Brazilian Jiu-Jitsu — and Generalized AI instantly
                creates a structured course tailored just for you.
              </p>
            </div>

            <div className="space-y-10">
              <ChatInput
                onSubmit={handleSubmit}
                placeholder="What do you want to learn today?"
                models={[
                  {
                    id: "lite",
                    name: "Lite",
                    description: "Quick course generation",
                    iconPath: "/model-icons/Lite_icon.png",
                    credits: PROCESSOR_CREDITS.lite,
                    disabled:
                      !walletAddress ||
                      !hasEnoughCredits(availableCredits, "lite"),
                    tooltipMessage: !walletAddress
                      ? "Please connect your wallet to create a course"
                      : !hasEnoughCredits(availableCredits, "lite")
                        ? getInsufficientCreditsMessage(
                            "lite",
                            availableCredits,
                          )
                        : undefined,
                  },
                  {
                    id: "core",
                    name: "Core",
                    description: "Comprehensive course with more depth",
                    iconPath: "/model-icons/Ultra_icon.png",
                    credits: PROCESSOR_CREDITS.core,
                    disabled:
                      !walletAddress ||
                      currentPlan === PaymentPlan.FREE ||
                      !hasEnoughCredits(availableCredits, "core"),
                    tooltipMessage: !walletAddress
                      ? "Please connect your wallet to create a course"
                      : currentPlan === PaymentPlan.FREE
                        ? "Core processor is not available on the FREE plan. Please upgrade."
                        : !hasEnoughCredits(availableCredits, "core")
                          ? getInsufficientCreditsMessage(
                              "core",
                              availableCredits,
                            )
                          : undefined,
                  },
                ]}
                defaultModel="Lite"
                showModelSelector={true}
              />

              <PromptSuggestions
                onSelectPrompt={handlePromptSelect}
                suggestions={[
                  {
                    text: "create a course on full-stack web development with Next.js",
                  },
                  {
                    text: "create a course on data structures and algorithms for interviews",
                  },
                  {
                    text: "create a course on AI product development from idea to launch",
                  },
                  {
                    text: "create a course on personal finance and investing for beginners",
                  },
                  { text: "create a course on cybersecurity fundamentals" },
                  {
                    text: "create a course on UI/UX design principles and prototyping",
                  },
                  {
                    text: "create a course on startup fundraising and venture capital",
                  },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Browse Popular Courses Section */}
        <div className="pb-16" style={{ backgroundColor: "#FFFFFF" }}>
          <div className="w-full max-w-362.5 mx-auto px-6">
            <div id="browse-popular-courses" className="space-y-6 pt-16">
              {/* Section Header */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-brand-orange"></span>
                    <span className="font-jetbrains text-[10px] leading-[15px] tracking-[2px] uppercase text-foreground font-normal">
                      WEB3 COURSES
                    </span>
                  </div>
                  <h2 className="font-bricolage text-[72px] leading-[72px] tracking-[-3.6px] font-normal">
                    <span className="text-[#C0C0C0] block">BROWSE POPULAR</span>
                    <span className="text-foreground block">COURSES</span>
                  </h2>
                </div>
                <div className="flex flex-col justify-end pb-2">
                  <p className="font-jetbrains text-[11px] leading-[18px] tracking-[1px] uppercase text-foreground font-normal text-right">
                    Check out courses related to web3, digital marketing,
                    crypto, sports, etc.
                  </p>
                </div>
              </div>

              {/* Course Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {POPULAR_COURSES.map((course) => (
                  <button
                    key={course.prompt}
                    onClick={() => handlePromptSelect(course.prompt)}
                    className="group cursor-pointer bg-[#F5F5F5] p-3 rounded-lg hover:bg-gray-100 transition-all"
                  >
                    <div className="relative flex flex-col bg-[#F5F5F5] border border-[#D1D1D1] rounded-md overflow-hidden transition-all duration-300 group-hover:shadow-lg group-hover:scale-[1.02]">
                      {/* Corner decorators */}
                      <div className="absolute top-3 left-3 w-2 h-2 rounded-full border border-gray-400 bg-[#F5F5F5] z-10 flex items-center justify-center">
                        <div className="w-1 h-[1px] bg-gray-400 rotate-[-45deg]"></div>
                      </div>
                      <div className="absolute top-3 right-3 w-2 h-2 rounded-full border border-gray-400 bg-[#F5F5F5] z-10 flex items-center justify-center">
                        <div className="w-1 h-[1px] bg-gray-400 rotate-[-45deg]"></div>
                      </div>

                      {/* Category label */}
                      <div className="px-4 pt-4 pb-2">
                        <span className="font-jetbrains text-[10px] tracking-[1.5px] uppercase text-gray-500 font-normal">
                          {course.category}
                        </span>
                      </div>

                      {/* Course image */}
                      <div className="relative w-full h-48 bg-[#F5F5F5] overflow-hidden px-4">
                        <Image
                          src={course.imageSrc}
                          alt={course.imageAlt}
                          fill
                          className="object-contain"
                        />
                      </div>

                      {/* Course info */}
                      <div className="px-4 pb-4 text-left space-y-2 border-t border-[#E5E5E5] pt-4">
                        <h3 className="font-poppins text-base font-semibold text-gray-900 leading-tight">
                          {course.title}
                        </h3>
                        <p className="font-jetbrains text-[11px] text-gray-600 leading-relaxed uppercase tracking-wide">
                          {course.description}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Manifesto / About Section */}
        <ManifestoSection />

        {/* Pricing Plans Section */}
        <PricingSection />

        {/* Testimonials & Partners Section */}
        <TestimonialsSection />

        <Footer />
      </div>
    );
  }

  // Error state
  if (error && !isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <h1 className="text-2xl font-semibold text-destructive mb-4">
            Course Creation Error
          </h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Button onClick={handleBack} variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-background flex flex-col">
      <Header
        userPlan={currentPlan}
        sessionInfo={{
          title:
            isLoading && !generatedCourse
              ? currentQuery || "Creating course..."
              : displayTitle,
          processor: displayProcessor,
          sessionId: actualSessionId || "",
          isBookmarked,
          isLoading,
          sessionStatus,
          sessionData: actualSessionId ? { isShared, shareUrl } : undefined,
          onBack: handleBack,
          onEditTitle:
            actualSessionId && !isLoading ? handleEditTitle : () => {},
          onBookmark: actualSessionId ? handleBookmark : () => {},
          onDelete: actualSessionId && !isLoading ? handleDelete : () => {},
          onShare: actualSessionId && !isLoading ? handleShare : () => {},
          onExport:
            actualSessionId &&
            !isLoading &&
            (generatedCourse || streamState.course)
              ? handleExport
              : undefined,
        }}
      />

      <div className="flex-1 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-4 h-full">
          {isLoading && (
            <CourseStreamingProgress
              streamState={streamState}
              query={currentQuery}
            />
          )}

          {!isLoading && sessionPolling.isPolling && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-6">
                <ProcessingLoader
                  title="Course Generation in Progress"
                  description="Your course is being generated. You can continue using the app."
                  variant="compact"
                />
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    {sessionPolling.secondsUntilNextPoll > 0 ? (
                      <p>
                        Next check in {sessionPolling.secondsUntilNextPoll}{" "}
                        seconds... (Poll {sessionPolling.pollCount}/{60})
                      </p>
                    ) : (
                      <p>
                        Checking status... (Poll {sessionPolling.pollCount}/{60}
                        )
                      </p>
                    )}
                  </div>
                  <Button
                    onClick={() => sessionPolling.refreshNow()}
                    variant="outline"
                    size="sm"
                    disabled={sessionPolling.secondsUntilNextPoll === 0}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4 rotate-90" />
                    Check Now
                  </Button>
                </div>
              </div>
            </div>
          )}

          {!isLoading && !sessionPolling.isPolling && courseToDisplay && (
            <CourseViewer
              course={courseToDisplay}
              onProgressUpdate={handleCourseProgressUpdate}
              className="h-full"
            />
          )}

          {!isLoading &&
            !sessionPolling.isPolling &&
            !courseToDisplay &&
            isCourseActive && (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">
                  Course generation completed but no content was received.
                </p>
                <Button onClick={handleBack} variant="outline">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
              </div>
            )}
        </div>
      </div>

      <EditTitleDialog
        isOpen={showEditDialog}
        title={editedTitle}
        onTitleChange={setEditedTitle}
        onConfirm={confirmEditTitle}
        onCancel={() => setShowEditDialog(false)}
        onOpenChange={setShowEditDialog}
        isUpdating={updateMutation.isPending}
      />

      <DeleteChatSessionDialog
        isOpen={showDeleteDialog}
        sessionTitle={
          customTitle ||
          courseToDisplay?.title ||
          currentQuery ||
          "Course Session"
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setShowDeleteDialog(false)}
        onOpenChange={setShowDeleteDialog}
      />

      <ShareDialog
        isOpen={showShareDialog}
        onClose={handleShareDialogClose}
        sessionId={actualSessionId || ""}
        sessionTitle={
          customTitle ||
          courseToDisplay?.title ||
          currentQuery ||
          "Course Session"
        }
        sessionData={actualSessionId ? { isShared, shareUrl } : undefined}
        onShared={(url) => {
          setIsShared(true);
          setShareUrl(url);
        }}
        onUnshared={() => {
          setIsShared(false);
          setShareUrl("");
        }}
      />
    </div>
  );
}

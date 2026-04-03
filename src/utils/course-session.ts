import { Course, MastraFinalResponseEventData } from "@/types/course";
import { Message } from "@/types/chat-sessions";
import { convertAPICourseStructureToCourse } from "./course-converter";

/**
 * Extracts course data from a session message
 * Checks multiple locations where course data might be stored
 */
export function extractCourseFromMessage(
  message: Message,
  sessionId: string
): Course | null {
  let courseData: Course | null = null;

  // 1. Check responseData for courseStructure (new API structure)
  if (message.responseData && typeof message.responseData === 'object') {
    const responseData = message.responseData as { courseStructure?: unknown; podcastAudio?: { url: string; duration: number; transcript: string } };
    if (responseData.courseStructure) {
      courseData = convertAPICourseStructureToCourse(
        responseData.courseStructure as never, 
        sessionId,
        responseData.podcastAudio
      );
    }
  }

  // 2. Check streamingEvents for mastra_final_response event with courseStructure (legacy)
  if (!courseData && message.streamingEvents && Array.isArray(message.streamingEvents)) {
    const finalResponseEvent = message.streamingEvents.find(
      (event) => event.type === 'mastra_final_response'
    );

    if (finalResponseEvent?.data) {
      const eventData = finalResponseEvent.data as unknown as MastraFinalResponseEventData;
      if (eventData.courseStructure) {
        courseData = convertAPICourseStructureToCourse(
          eventData.courseStructure, 
          sessionId,
          eventData.podcastAudio
        );
      }
    }
  }

  // 3. Check if course data is in finalMetrics (legacy)
  if (!courseData && message.finalMetrics?.course) {
    courseData = message.finalMetrics.course as Course;
  }

  return courseData;
}

/**
 * Finds the assistant message with completed course data
 */
export function findCompletedCourseMessage(messages: Message[]): Message | undefined {
  // Find the last ASSISTANT message with responseData containing courseStructure
  return messages
    .filter((m) => m.role === 'ASSISTANT')
    .reverse()
    .find((m) => {
      if (m.responseData && typeof m.responseData === 'object') {
        const responseData = m.responseData as { courseStructure?: unknown };
        return !!responseData.courseStructure;
      }
      return false;
    });
}

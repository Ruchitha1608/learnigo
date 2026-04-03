import { NextResponse } from "next/server";
import { getOpenMeterEventsApi } from "@/service-apis/user-api";
import { EventType } from "@/types/usage";

const validEventTypes: EventType[] = [
  "course-generation",
] as EventType[];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const eventTypeParam = searchParams.get("eventType");

  // Validate eventType
  if (!eventTypeParam || !validEventTypes.includes(eventTypeParam as EventType)) {
    return NextResponse.json(
      { error: `Invalid or missing eventType parameter. Valid types: ${validEventTypes.join(", ")}` },
      { status: 400 }
    );
  }

  const eventType = eventTypeParam as EventType;

  try {
    const events = await getOpenMeterEventsApi(eventType);
    return NextResponse.json(events);
  } catch (error) {
    console.error("❌ [API Route] Error:", error);
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}

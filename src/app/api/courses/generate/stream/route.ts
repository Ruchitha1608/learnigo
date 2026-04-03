import { NextRequest } from "next/server";
import { getAuthHeader } from "@/lib/token";
import { env } from "@/env";

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, message, processor, title } = body;

    // Validate request
    if (!message?.trim()) {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!processor || !['lite', 'core'].includes(processor)) {
      return new Response(
        JSON.stringify({ error: 'Valid processor is required (lite or core)' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get authorization header from cookies/session
    const accessToken = await getAuthHeader();
    if (!accessToken) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Prepare request to backend
    const baseURL = env.NEXT_PUBLIC_LLM_BASE_URL;
    const url = `${baseURL}/courses/generate/stream`;

    const normalizedRequest = {
      message: message.trim(),
      processor: processor.toLowerCase(),
      title,
      ...(sessionId && { sessionId }),
    };

    // Make request to backend with streaming
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Accept": "text/event-stream",
        "Authorization": accessToken,
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
      body: JSON.stringify(normalizedRequest),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      return new Response(
        JSON.stringify({ error: `Backend error: ${response.statusText}`, details: errorText }),
        { status: response.status, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!response.body) {
      return new Response(
        JSON.stringify({ error: 'No response body from backend' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Create a streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body!.getReader();
        const decoder = new TextDecoder();

        try {
          while (true) {
            const { done, value } = await reader.read();
            
            if (done) {
              controller.close();
              break;
            }

            // Forward the chunk to the client
            const chunk = decoder.decode(value, { stream: true });
            controller.enqueue(encoder.encode(chunk));
          }
        } catch (error) {
          controller.error(error);
        }
      },
    });

    // Return streaming response with proper headers
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no', // Disable nginx buffering
      },
    });

  } catch (error) {
    return new Response(
      JSON.stringify({ 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

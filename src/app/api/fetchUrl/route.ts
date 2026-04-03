import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error-handle";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(req: Request) {
  try {
    const { fileUrl } = await req.json();

    if (!fileUrl) {
      return NextResponse.json(
        { status: "error", message: "Missing fileUrl parameter" },
        { status: 400 },
      );
    }

    // Validate that fileUrl is a string
    if (typeof fileUrl !== "string") {
      return NextResponse.json(
        { status: "error", message: "fileUrl must be a string" },
        { status: 400 },
      );
    }

    // Validate that fileUrl is a valid URL
    try {
      new URL(fileUrl);
    } catch {
      return NextResponse.json(
        { status: "error", message: "Invalid URL format" },
        { status: 400 },
      );
    }
    const response = await fetch(fileUrl, {
      method: "GET",
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.statusText}`);
    }

    const contentType =
      response.headers.get("content-type") || "application/octet-stream";
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new Response(buffer, {
      headers: {
        ...corsHeaders,
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="file.pdf"`,
      },
    });
  } catch (error) {
    return handleApiError(error, {
      message: "File fetch failed",
      status: 500,
    });
  }
}

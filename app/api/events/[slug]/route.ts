import connectDB from "@/lib/mongodb";
import Event, { IEvent } from "@/database/event.model";
import { NextRequest, NextResponse } from "next/server";

// Type for plain event object returned from lean() query
// Represents the event data without Mongoose document methods
type EventResponse = {
  _id: string;
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
};

/**
 * GET /api/events/[slug]
 * Fetches a single event by its slug
 * 
 * @param req - Next.js request object
 * @param context - Route context containing dynamic route parameters
 * @returns JSON response with event data or error message
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> | { slug: string } }
): Promise<NextResponse> {
  try {
    // Extract and validate slug parameter
    // Handle both sync and async params (Next.js 15+ uses async params)
    const params = await Promise.resolve(context.params);
    const { slug } = params;

    // Validate slug exists and is not empty
    if (!slug || typeof slug !== "string" || slug.trim().length === 0) {
      return NextResponse.json(
        { 
          message: "Invalid slug parameter",
          error: "Slug is required and must be a non-empty string"
        },
        { status: 400 }
      );
    }

    // Normalize slug (lowercase and trim to match database storage)
    const normalizedSlug = slug.toLowerCase().trim();

    // Validate slug format (alphanumeric, hyphens, and underscores only)
    const slugPattern = /^[a-z0-9-_]+$/;
    if (!slugPattern.test(normalizedSlug)) {
      return NextResponse.json(
        { 
          message: "Invalid slug format",
          error: "Slug can only contain lowercase letters, numbers, hyphens, and underscores"
        },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Query event by slug (using lean() for better performance with plain objects)
    const event = await Event.findOne({ slug: normalizedSlug }).lean<EventResponse>();

    // Handle event not found
    if (!event) {
      return NextResponse.json(
        { 
          message: "Event not found",
          error: `No event found with slug: ${normalizedSlug}`
        },
        { status: 404 }
      );
    }

    // Return successful response with event data
    return NextResponse.json(
      { 
        message: "Event fetched successfully",
        event 
      },
      { status: 200 }
    );

  } catch (error) {
    // Log error for debugging (in production, use proper logging service)
    console.error("Error fetching event by slug:", error);

    // Handle Mongoose validation errors
    if (error instanceof Error && error.name === "ValidationError") {
      return NextResponse.json(
        { 
          message: "Validation error",
          error: error.message
        },
        { status: 400 }
      );
    }

    // Handle database connection errors
    if (error instanceof Error && error.message.includes("MongoServerError")) {
      return NextResponse.json(
        { 
          message: "Database error",
          error: "Failed to connect to database"
        },
        { status: 500 }
      );
    }

    // Handle unexpected errors
    return NextResponse.json(
      { 
        message: "Internal server error",
        error: error instanceof Error ? error.message : "An unexpected error occurred"
      },
      { status: 500 }
    );
  }
}


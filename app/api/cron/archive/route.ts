import { NextResponse } from "next/server";
import { autoArchiveMagazines } from "@/lib/auto-archive";

/**
 * API endpoint to manually trigger auto-archiving
 * Can be called by cron jobs or external services
 * 
 * Usage:
 * GET /api/cron/archive
 * 
 * Optional: Add authorization header for security
 */
export async function GET() {
  try {
    // Optional: Check for authorization
    // const authHeader = request.headers.get("authorization");
    // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    // }

    const archivedCount = await autoArchiveMagazines();

    return NextResponse.json({
      success: true,
      message: `Auto-archived ${archivedCount} magazine(s)`,
      archivedCount,
    });
  } catch (error) {
    console.error("Error in archive cron:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Failed to auto-archive magazines" 
      },
      { status: 500 }
    );
  }
}

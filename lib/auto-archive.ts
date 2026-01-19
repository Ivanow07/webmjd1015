import prisma from "./prisma";

/**
 * Automatically archive magazines that have passed their archiveDate
 * This function should be called periodically or before fetching magazines
 */
export async function autoArchiveMagazines() {
  try {
    const now = new Date();
    
    // Find all magazines that should be archived but aren't yet
    const magazinesToArchive = await prisma.magazine.findMany({
      where: {
        isArchived: false,
        archiveDate: { lte: now },
      },
      select: { id: true },
    });

    if (magazinesToArchive.length > 0) {
      // Archive them all at once
      await prisma.magazine.updateMany({
        where: {
          id: { in: magazinesToArchive.map((m) => m.id) },
        },
        data: {
          isArchived: true,
        },
      });

      console.log(`Auto-archived ${magazinesToArchive.length} magazine(s)`);
    }

    return magazinesToArchive.length;
  } catch (error) {
    console.error("Error auto-archiving magazines:", error);
    return 0;
  }
}

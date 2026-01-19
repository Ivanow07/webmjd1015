"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// Dynamically import PageFlipBook to avoid SSR issues
const PageFlipBook = dynamic(
  () => import("./PageFlipBook").then((mod) => mod.PageFlipBook),
  {
    ssr: false,
    loading: () => (
      <div className="flex flex-col items-center gap-4 py-6">
        <div className="flex gap-1">
          <Skeleton className="w-[350px] h-[467px] md:w-[400px] md:h-[533px]" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="w-10 h-10 rounded-md" />
          <Skeleton className="w-24 h-4" />
          <Skeleton className="w-10 h-10 rounded-md" />
        </div>
      </div>
    ),
  }
);

interface Page {
  id: string;
  pageNumber: number;
  imageUrl: string;
}

interface MagazineViewerProps {
  pages: Page[];
  coverUrl?: string;
  title: string;
}

export function MagazineViewer({ pages, coverUrl, title }: MagazineViewerProps) {
  return <PageFlipBook pages={pages} coverUrl={coverUrl} title={title} />;
}

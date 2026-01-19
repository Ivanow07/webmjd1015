"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import HTMLFlipBook from "react-pageflip";
import Image from "next/image";
import { 
  ChevronLeft, 
  ChevronRight, 
  Maximize2,
  Minimize2,
  BookOpen,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface Page {
  id: string;
  pageNumber: number;
  imageUrl: string;
}

interface PageFlipBookProps {
  pages: Page[];
  coverUrl?: string;
  title: string;
}

type ViewMode = "single" | "double";

// Forward ref component for pages
const PageComponent = ({ 
  imageUrl, 
  pageNumber, 
  isDoublePage, 
  hasCover 
}: { 
  imageUrl: string; 
  pageNumber: number; 
  isDoublePage?: boolean;
  hasCover?: boolean;
}) => {
  const [isLoading, setIsLoading] = useState(true);

  // Calculate page numbers for display
  let displayPageNumbers: string;
  
  if (pageNumber === 0 && hasCover) {
    displayPageNumbers = "Корица";
  } else if (isDoublePage) {
    // For double page spread view
    // If there's a cover, subtract 1 from pageNumber to account for it
    const adjustedPageNumber = hasCover ? pageNumber - 1 : pageNumber;
    const leftPage = adjustedPageNumber * 2 + 1;
    const rightPage = adjustedPageNumber * 2 + 2;
    displayPageNumbers = `${leftPage}-${rightPage}`;
  } else {
    // For single page view, just show the actual page number
    displayPageNumbers = `${pageNumber}`;
  }

  return (
    <div className="page-content relative w-full h-full bg-white shadow-lg">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <Skeleton className="w-full h-full" />
        </div>
      )}
      <Image
        src={imageUrl}
        alt={`Страница ${displayPageNumbers}`}
        fill
        className={cn(
          "object-contain transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100"
        )}
        onLoad={() => setIsLoading(false)}
        sizes="(max-width: 768px) 100vw, 50vw"
        priority={pageNumber <= 2}
      />
      <div className="absolute bottom-2 left-0 right-0 text-center">
        <span className="text-xs text-muted-foreground bg-white/80 px-2 py-1 rounded">
          {displayPageNumbers}
        </span>
      </div>
    </div>
  );
};

// Single page component for single view mode
const SinglePageView = ({ 
  pages, 
  currentPage, 
  setCurrentPage,
  isFullscreen,
  hasCover,
}: { 
  pages: Page[]; 
  currentPage: number;
  setCurrentPage: (page: number) => void;
  isFullscreen: boolean;
  hasCover: boolean;
}) => {
  const page = pages[currentPage];
  const [isLoading, setIsLoading] = useState(true);

  // Reset loading state when page changes
  useEffect(() => {
    setIsLoading(true);
  }, [currentPage]);

  if (!page) return null;

  // Calculate page display for single-page view
  let displayPageNumbers: string;
  if (currentPage === 0 && hasCover) {
    displayPageNumbers = "Корица";
  } else {
    // Calculate actual page numbers
    const adjustedPage = hasCover ? currentPage - 1 : currentPage;
    const leftPage = adjustedPage * 2 + 1;
    const rightPage = adjustedPage * 2 + 2;
    displayPageNumbers = `Страници ${leftPage}-${rightPage}`;
  }

  return (
    <div 
      className={cn(
        "relative bg-white shadow-2xl rounded-lg overflow-hidden transition-all duration-300",
        isFullscreen ? "w-[500px] h-[667px]" : "w-[350px] h-[467px] sm:w-[400px] sm:h-[533px]"
      )}
    >
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
          <Skeleton className="w-full h-full" />
        </div>
      )}
      <Image
        src={page.imageUrl}
        alt={displayPageNumbers}
        fill
        className={cn(
          "object-contain transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100"
        )}
        onLoad={() => setIsLoading(false)}
        sizes="(max-width: 768px) 100vw, 500px"
        priority
      />
      <div className="absolute bottom-3 left-0 right-0 text-center">
        <span className="text-sm text-muted-foreground bg-white/90 px-3 py-1.5 rounded-full shadow">
          {displayPageNumbers}
        </span>
      </div>
      
      {/* Touch areas for navigation */}
      <button
        className="absolute left-0 top-0 bottom-0 w-1/3 cursor-pointer opacity-0 hover:opacity-100 transition-opacity"
        onClick={() => currentPage > 0 && setCurrentPage(currentPage - 1)}
        aria-label="Предишна страница"
      >
        <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/20 rounded-full p-2">
          <ChevronLeft className="h-6 w-6 text-white" />
        </div>
      </button>
      <button
        className="absolute right-0 top-0 bottom-0 w-1/3 cursor-pointer opacity-0 hover:opacity-100 transition-opacity"
        onClick={() => currentPage < pages.length - 1 && setCurrentPage(currentPage + 1)}
        aria-label="Следваща страница"
      >
        <div className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/20 rounded-full p-2">
          <ChevronRight className="h-6 w-6 text-white" />
        </div>
      </button>
    </div>
  );
};

export function PageFlipBook({ pages, coverUrl, title }: PageFlipBookProps) {
  const bookRef = useRef<any>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("double");
  const [dimensions, setDimensions] = useState({ width: 400, height: 533 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Prepare all pages including cover
  const allPages = coverUrl 
    ? [{ id: "cover", pageNumber: 0, imageUrl: coverUrl }, ...pages]
    : pages;

  // Calculate responsive dimensions for double page view
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current && viewMode === "double") {
        const containerWidth = containerRef.current.offsetWidth;
        const isMobile = window.innerWidth < 768;
        
        if (isMobile) {
          // On mobile, show single page width
          let width = Math.min(containerWidth - 40, 350);
          let height = width * (4 / 3); // 3:4 aspect ratio
          
          const maxHeight = window.innerHeight * (isFullscreen ? 0.85 : 0.7);
          if (height > maxHeight) {
            height = maxHeight;
            width = height * (3 / 4);
          }
          
          setDimensions({ width: Math.floor(width), height: Math.floor(height) });
        } else {
          // On desktop, show double page spread
          // Each page should be roughly half the available width
          const availableWidth = isFullscreen 
            ? Math.min(window.innerWidth - 100, 1200)  // Leave space for controls
            : Math.min(containerWidth - 80, 900);
          
          // Width for a single page in the spread
          let width = Math.floor(availableWidth / 2);
          let height = width * (4 / 3); // 3:4 aspect ratio
          
          // Limit height to viewport
          const maxHeight = window.innerHeight * (isFullscreen ? 0.85 : 0.7);
          if (height > maxHeight) {
            height = maxHeight;
            width = height * (3 / 4);
          }
          
          setDimensions({ width: Math.floor(width), height: Math.floor(height) });
        }
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, [isFullscreen, viewMode]);

  const onFlip = useCallback((e: { data: number }) => {
    setCurrentPage(e.data);
  }, []);

  const onInit = useCallback(() => {
    if (bookRef.current) {
      setTotalPages(bookRef.current.pageFlip().getPageCount());
    }
  }, []);

  const goToPrevPage = () => {
    if (viewMode === "single") {
      if (currentPage > 0) {
        setCurrentPage(currentPage - 1);
      }
    } else {
      if (bookRef.current) {
        bookRef.current.pageFlip().flipPrev();
      }
    }
  };

  const goToNextPage = () => {
    if (viewMode === "single") {
      if (currentPage < allPages.length - 1) {
        setCurrentPage(currentPage + 1);
      }
    } else {
      if (bookRef.current) {
        bookRef.current.pageFlip().flipNext();
      }
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const toggleViewMode = () => {
    setViewMode(viewMode === "single" ? "double" : "single");
    // Reset to first page when switching modes
    setCurrentPage(0);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        goToPrevPage();
      } else if (e.key === "ArrowRight") {
        goToNextPage();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPage, viewMode]);

  if (allPages.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-muted rounded-lg">
        <p className="text-muted-foreground">Няма налични страници</p>
      </div>
    );
  }

  // Calculate display values
  let displayedCurrentPage: number;
  let displayedTotalPages: number;
  
  if (viewMode === "single") {
    // Single page view - show spread numbers
    if (currentPage === 0 && coverUrl) {
      displayedCurrentPage = 1; // Cover
    } else {
      const adjustedPage = coverUrl ? currentPage - 1 : currentPage;
      displayedCurrentPage = adjustedPage * 2 + 1; // Show left page of spread
    }
    // Total spreads
    const contentPages = coverUrl ? allPages.length - 1 : allPages.length;
    displayedTotalPages = contentPages * 2;
  } else {
    // Double page view - show book page index
    displayedCurrentPage = currentPage + 1;
    displayedTotalPages = totalPages || allPages.length;
  }

  return (
    <TooltipProvider>
      <div
        ref={containerRef}
        className={cn(
          "flex flex-col items-center gap-4 py-6",
          isFullscreen && "bg-background fixed inset-0 z-50 justify-center"
        )}
      >
        {/* Title in fullscreen */}
        {isFullscreen && (
          <h2 className="font-serif text-xl font-semibold text-center">{title}</h2>
        )}

        {/* View Mode Toggle - above the book */}
        <div className="flex items-center gap-2 bg-muted/50 rounded-full p-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === "single" ? "default" : "ghost"}
                size="sm"
                onClick={() => viewMode !== "single" && toggleViewMode()}
                className="rounded-full gap-2"
              >
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">Единична</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Единична страница</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant={viewMode === "double" ? "default" : "ghost"}
                size="sm"
                onClick={() => viewMode !== "double" && toggleViewMode()}
                className="rounded-full gap-2"
              >
                <BookOpen className="h-4 w-4" />
                <span className="hidden sm:inline">Двойна</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Двойна страница (книга)</TooltipContent>
          </Tooltip>
        </div>

        {/* Book Container */}
        <div className="relative">
          {viewMode === "single" ? (
            <SinglePageView
              pages={allPages}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              isFullscreen={isFullscreen}
              hasCover={!!coverUrl}
            />
          ) : (
            /* @ts-ignore - react-pageflip types issue */
            <HTMLFlipBook
              ref={bookRef}
              width={dimensions.width}
              height={dimensions.height}
              size="stretch"
              minWidth={250}
              maxWidth={700}
              minHeight={333}
              maxHeight={933}
              showCover={!!coverUrl}
              mobileScrollSupport={true}
              onFlip={onFlip}
              onInit={onInit}
              className="magazine-book shadow-2xl"
              style={{}}
              startPage={0}
              drawShadow={true}
              flippingTime={700}
              usePortrait={false}
              startZIndex={0}
              autoSize={true}
              maxShadowOpacity={0.4}
              showPageCorners={true}
              disableFlipByClick={false}
              swipeDistance={50}
              clickEventForward={true}
              useMouseEvents={true}
            >
              {allPages.map((page, index) => (
                <div key={page.id} className="page bg-white">
                  <PageComponent 
                    imageUrl={page.imageUrl} 
                    pageNumber={index}
                    isDoublePage={true}
                    hasCover={!!coverUrl}
                  />
                </div>
              ))}
            </HTMLFlipBook>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={goToPrevPage}
                disabled={currentPage === 0}
                aria-label="Предишна страница"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Предишна страница</TooltipContent>
          </Tooltip>

          <div className="px-4 text-sm text-muted-foreground min-w-[100px] text-center">
            {displayedCurrentPage} / {displayedTotalPages}
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={goToNextPage}
                disabled={currentPage >= allPages.length - 1}
                aria-label="Следваща страница"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Следваща страница</TooltipContent>
          </Tooltip>

          <div className="w-px h-6 bg-border mx-2" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                onClick={toggleFullscreen}
                aria-label={isFullscreen ? "Изход от цял екран" : "Цял екран"}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isFullscreen ? "Изход от цял екран" : "Цял екран"}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Page indicator for mobile */}
        <p className="text-xs text-muted-foreground md:hidden text-center">
          {viewMode === "single" 
            ? "Плъзнете или натиснете страните за навигация"
            : "Плъзнете или натиснете ъглите за разлистване"
          }
        </p>
      </div>
    </TooltipProvider>
  );
}

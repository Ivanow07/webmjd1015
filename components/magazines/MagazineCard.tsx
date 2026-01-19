"use client";

import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { bg } from "date-fns/locale";
import { Calendar, BookOpen } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface MagazineCardProps {
  id: string;
  title: string;
  coverUrl: string;
  publishDate: Date;
  pageCount?: number;
  isArchived?: boolean;
  className?: string;
}

export function MagazineCard({
  id,
  title,
  coverUrl,
  publishDate,
  pageCount,
  isArchived,
  className,
}: MagazineCardProps) {
  return (
    <Link href={`/magazines/${id}`}>
      <Card
        className={cn(
          "group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
          className
        )}
      >
        <div className="relative aspect-[3/4] overflow-hidden bg-muted">
          <Image
            src={coverUrl}
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
          {isArchived && (
            <div className="absolute inset-0 bg-black/20" />
          )}
          {isArchived && (
            <Badge
              variant="secondary"
              className="absolute top-3 right-3"
            >
              Архив
            </Badge>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>
        <CardContent className="p-4">
          <h3 className="font-serif text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </h3>
          <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <span>{format(new Date(publishDate), "d MMM yyyy", { locale: bg })}</span>
            </div>
            {pageCount && (
              <div className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" />
                <span>{pageCount} стр.</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

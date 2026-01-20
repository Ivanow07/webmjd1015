"use client";

import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { bg } from "date-fns/locale";
import { Calendar, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArticleCategory } from "@prisma/client";
import { cn } from "@/lib/utils";

interface ArticleCardProps {
  slug: string;
  title: string;
  excerpt?: string | null;
  coverImage?: string | null;
  category: ArticleCategory;
  publishedAt: Date | null;
  authorName?: string;
  className?: string;
  featured?: boolean;
}

const categoryLabels: Record<ArticleCategory, string> = {
  NEWS: "Новини",
  BLOG: "Блог",
  VLOG: "Влог",
};

const categoryColors: Record<ArticleCategory, string> = {
  NEWS: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  BLOG: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  VLOG: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
};

export function ArticleCard({
  slug,
  title,
  excerpt,
  coverImage,
  category,
  publishedAt,
  authorName,
  className,
  featured = false,
}: ArticleCardProps) {
  if (featured && coverImage) {
    return (
      <Link href={`/articles/${slug}`}>
        <Card
          className={cn(
            "group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
            className
          )}
        >
          <div className="grid md:grid-cols-2">
            <div className="relative aspect-[16/10] md:aspect-auto overflow-hidden bg-muted">
              <Image
                src={coverImage}
                alt={title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
            <CardContent className="flex flex-col justify-center p-6 md:p-8">
              <Badge
                variant="secondary"
                className={cn("w-fit mb-3", categoryColors[category])}
              >
                {categoryLabels[category]}
              </Badge>
              <h3 className="font-serif text-xl md:text-2xl font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                {title}
              </h3>
              {excerpt && (
                <p className="mt-3 text-muted-foreground line-clamp-3">
                  {excerpt}
                </p>
              )}
              <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                {publishedAt && (
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    <span>{format(new Date(publishedAt), "d MMM yyyy", { locale: bg })}</span>
                  </div>
                )}
                {authorName && (
                  <div className="flex items-center gap-1.5">
                    <User className="h-4 w-4" />
                    <span>{authorName}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/articles/${slug}`}>
      <Card
        className={cn(
          "group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
          className
        )}
      >
        {coverImage && (
          <div className="relative aspect-[16/10] overflow-hidden bg-muted">
            <Image
              src={coverImage}
              alt={title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          </div>
        )}
        <CardContent className={cn("p-4", !coverImage && "pt-4")}>
          <Badge
            variant="secondary"
            className={cn("mb-2", categoryColors[category])}
          >
            {categoryLabels[category]}
          </Badge>
          <h3 className="font-serif text-lg font-semibold line-clamp-2 group-hover:text-primary transition-colors">
            {title}
          </h3>
          {excerpt && (
            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
              {excerpt}
            </p>
          )}
          <div className="mt-3 flex items-center gap-4 text-sm text-muted-foreground">
            {publishedAt && (
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                <span>{format(new Date(publishedAt), "d MMM yyyy", { locale: bg })}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

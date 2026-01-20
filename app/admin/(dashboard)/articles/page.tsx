import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { bg } from "date-fns/locale";
import { Plus, FileText, Edit, Eye, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { ArticleCategory } from "@prisma/client";

export const metadata: Metadata = {
  title: "Статии | Админ",
};

const categoryLabels: Record<ArticleCategory, string> = {
  NEWS: "Новини",
  BLOG: "Блог",
  VLOG: "Влог",
};

const categoryColors: Record<ArticleCategory, string> = {
  NEWS: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
  BLOG: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200",
  VLOG: "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200",
};

async function getArticles() {
  try {
    return await prisma.article.findMany({
      orderBy: { createdAt: "desc" },
      include: { author: { select: { name: true } } },
    });
  } catch {
    return [];
  }
}

export default async function AdminArticlesPage() {
  const articles = await getArticles();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Статии</h1>
          <p className="mt-1 text-muted-foreground">
            Управление на статии и блог постове
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/articles/new">
            <Plus className="mr-2 h-4 w-4" />
            Нова статия
          </Link>
        </Button>
      </div>

      {/* Table */}
      {articles.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[60px]">Корица</TableHead>
                  <TableHead>Заглавие</TableHead>
                  <TableHead>Категория</TableHead>
                  <TableHead>Автор</TableHead>
                  <TableHead>Дата</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {articles.map((article) => (
                  <TableRow key={article.id}>
                    <TableCell>
                      {article.coverImage ? (
                        <div className="relative h-10 w-16 overflow-hidden rounded bg-muted">
                          <Image
                            src={article.coverImage}
                            alt={article.title}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                      ) : (
                        <div className="h-10 w-16 rounded bg-muted flex items-center justify-center">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate">
                      {article.title}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={categoryColors[article.category]}
                      >
                        {categoryLabels[article.category]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {article.author.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(article.createdAt), "d MMM yyyy", {
                        locale: bg,
                      })}
                    </TableCell>
                    <TableCell>
                      {article.published ? (
                        <Badge variant="default" className="gap-1">
                          <Circle className="h-2 w-2 fill-current" />
                          Публикувано
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <Circle className="h-2 w-2" />
                          Чернова
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {article.published && (
                          <Button asChild variant="ghost" size="icon">
                            <Link
                              href={`/articles/${article.slug}`}
                              target="_blank"
                            >
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        )}
                        <Button asChild variant="ghost" size="icon">
                          <Link href={`/admin/articles/${article.id}`}>
                            <Edit className="h-4 w-4" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Няма статии</p>
            <p className="text-muted-foreground mb-4">
              Създайте първата си статия
            </p>
            <Button asChild>
              <Link href="/admin/articles/new">
                <Plus className="mr-2 h-4 w-4" />
                Нова статия
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

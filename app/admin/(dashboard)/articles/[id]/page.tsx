import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArticleEditor } from "@/components/admin";
import prisma from "@/lib/prisma";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getArticle(id: string) {
  try {
    return await prisma.article.findUnique({
      where: { id },
    });
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const article = await getArticle(id);

  return {
    title: article
      ? `Редактиране: ${article.title} | Админ`
      : "Статията не е намерена",
  };
}

export default async function EditArticlePage({ params }: PageProps) {
  const { id } = await params;
  const article = await getArticle(id);

  if (!article) {
    notFound();
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button asChild variant="ghost" size="sm" className="gap-1 mb-4 -ml-2">
          <Link href="/admin/articles">
            <ArrowLeft className="h-4 w-4" />
            Назад
          </Link>
        </Button>
        <h1 className="font-serif text-3xl font-bold tracking-tight">
          Редактиране на статия
        </h1>
        <p className="mt-1 text-muted-foreground">{article.title}</p>
      </div>

      {/* Editor */}
      <ArticleEditor initialData={article} />
    </div>
  );
}

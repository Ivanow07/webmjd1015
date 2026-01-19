import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ArticleEditor } from "@/components/admin";

export const metadata: Metadata = {
  title: "Нова статия | Админ",
};

export default function NewArticlePage() {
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
          Нова статия
        </h1>
        <p className="mt-1 text-muted-foreground">
          Създайте нова статия или блог пост
        </p>
      </div>

      {/* Editor */}
      <ArticleEditor />
    </div>
  );
}

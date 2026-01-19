"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Upload, X, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ArticleCategory } from "@prisma/client";

// Dynamically import TiptapEditor to avoid SSR issues
const TiptapEditor = dynamic(
  () => import("./TiptapEditor").then((mod) => mod.TiptapEditor),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[350px] w-full" />,
  }
);

interface ArticleEditorProps {
  initialData?: {
    id: string;
    title: string;
    content: string;
    excerpt?: string | null;
    coverImage?: string | null;
    category: ArticleCategory;
    published: boolean;
  };
}

const categoryOptions = [
  { value: "NEWS", label: "Новини" },
  { value: "BLOG", label: "Блог" },
  { value: "VLOG", label: "Влог" },
];

export function ArticleEditor({ initialData }: ArticleEditorProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [title, setTitle] = useState(initialData?.title || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "");
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || "");
  const [category, setCategory] = useState<ArticleCategory>(
    initialData?.category || "NEWS"
  );
  const [published, setPublished] = useState(initialData?.published || false);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "suvet/articles");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      setCoverImage(data.url);
      toast.success("Изображението е качено успешно");
    } catch (error) {
      toast.error("Грешка при качване на изображението");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent, shouldPublish?: boolean) => {
    e.preventDefault();

    if (!title || !content) {
      toast.error("Моля, попълнете заглавието и съдържанието");
      return;
    }

    setIsLoading(true);

    try {
      const url = initialData
        ? `/api/articles/${initialData.id}`
        : "/api/articles";
      const method = initialData ? "PATCH" : "POST";

      const publishState = shouldPublish !== undefined ? shouldPublish : published;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          excerpt: excerpt || null,
          coverImage: coverImage || null,
          category,
          published: publishState,
        }),
      });

      if (!response.ok) throw new Error("Failed to save article");

      toast.success(
        initialData
          ? "Статията е обновена"
          : publishState
          ? "Статията е публикувана"
          : "Статията е запазена като чернова"
      );
      router.push("/admin/articles");
      router.refresh();
    } catch (error) {
      toast.error("Грешка при запазване на статията");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Заглавие *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Въведете заглавие"
                  className="text-lg"
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Съдържание *</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPreview(!showPreview)}
                    className="gap-1"
                  >
                    {showPreview ? (
                      <>
                        <EyeOff className="h-4 w-4" />
                        Редактор
                      </>
                    ) : (
                      <>
                        <Eye className="h-4 w-4" />
                        Преглед
                      </>
                    )}
                  </Button>
                </div>
                {showPreview ? (
                  <div
                    className="prose prose-lg dark:prose-invert max-w-none min-h-[300px] rounded-lg border border-input bg-background p-4"
                    dangerouslySetInnerHTML={{ __html: content }}
                  />
                ) : (
                  <TiptapEditor
                    content={content}
                    onChange={setContent}
                    placeholder="Започнете да пишете статията..."
                  />
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Publish Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Публикуване</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Категория</Label>
                <Select
                  value={category}
                  onValueChange={(value) => setCategory(value as ArticleCategory)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  disabled={isLoading}
                  onClick={(e) => handleSubmit(e, false)}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Чернова"
                  )}
                </Button>
                <Button
                  type="button"
                  className="flex-1"
                  disabled={isLoading}
                  onClick={(e) => handleSubmit(e, true)}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Публикувай"
                  )}
                </Button>
              </div>

              {initialData?.published && (
                <p className="text-xs text-muted-foreground text-center">
                  Тази статия е публикувана
                </p>
              )}
            </CardContent>
          </Card>

          {/* Cover Image */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Корица</CardTitle>
            </CardHeader>
            <CardContent>
              {coverImage ? (
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src={coverImage}
                    alt="Cover preview"
                    fill
                    className="object-cover rounded-lg"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-8 w-8"
                    onClick={() => setCoverImage("")}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <label
                  className={cn(
                    "flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors",
                    isUploading && "pointer-events-none opacity-50"
                  )}
                >
                  <div className="flex flex-col items-center justify-center">
                    {isUploading ? (
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    ) : (
                      <>
                        <Upload className="h-6 w-6 text-muted-foreground mb-1" />
                        <p className="text-xs text-muted-foreground">
                          Качи корица
                        </p>
                      </>
                    )}
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleCoverUpload}
                    disabled={isUploading}
                  />
                </label>
              )}
            </CardContent>
          </Card>

          {/* Excerpt */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Кратко описание</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Кратко описание за превю..."
                rows={3}
              />
              <p className="text-xs text-muted-foreground mt-2">
                Използва се за превюта в списъка със статии
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isLoading}
        >
          Отказ
        </Button>
      </div>
    </form>
  );
}

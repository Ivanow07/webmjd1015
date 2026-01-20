"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { format } from "date-fns";
import { Calendar, Upload, X, Loader2, FileImage, FilePlus, Archive, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Page {
  id?: string;
  pageNumber: number;
  imageUrl: string;
}

interface MagazineFormProps {
  initialData?: {
    id: string;
    title: string;
    description?: string | null;
    coverUrl: string;
    publishDate: Date;
    archiveDate: Date;
    isArchived: boolean;
    pages: Page[];
  };
}

export function MagazineForm({ initialData }: MagazineFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [coverUrl, setCoverUrl] = useState(initialData?.coverUrl || "");
  const [publishDate, setPublishDate] = useState(
    initialData?.publishDate
      ? format(new Date(initialData.publishDate), "yyyy-MM-dd'T'HH:mm")
      : format(new Date(), "yyyy-MM-dd'T'HH:mm")
  );
  const [archiveDate, setArchiveDate] = useState(
    initialData?.archiveDate
      ? format(new Date(initialData.archiveDate), "yyyy-MM-dd'T'HH:mm")
      : format(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), "yyyy-MM-dd'T'HH:mm") // 30 days from now
  );
  const [pages, setPages] = useState<Page[]>(initialData?.pages || []);

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "suvet/covers");

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      setCoverUrl(data.url);
      toast.success("Корицата е качена успешно");
    } catch (error) {
      toast.error("Грешка при качване на корицата");
    } finally {
      setIsUploading(false);
    }
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      toast.error("Моля, изберете PDF файл");
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "suvet/magazines");
      formData.append("resourceType", "auto");

      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) throw new Error("Upload failed");

      const uploadData = await uploadResponse.json();

      if (uploadData.pages && uploadData.pages > 0) {
        // Extract page URLs
        const pagesResponse = await fetch("/api/upload", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            publicId: uploadData.publicId,
            totalPages: uploadData.pages,
          }),
        });

        if (!pagesResponse.ok) throw new Error("Failed to extract pages");

        const pagesData = await pagesResponse.json();
        setPages(pagesData.pages);
        toast.success(`PDF качен успешно - ${uploadData.pages} страници`);
      } else {
        toast.error("Не можахме да извлечем страници от PDF");
      }
    } catch (error) {
      toast.error("Грешка при качване на PDF");
    } finally {
      setIsUploading(false);
    }
  };

  const handleImagePagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      const uploadedPages: Page[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "suvet/pages");

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) throw new Error(`Failed to upload ${file.name}`);

        const data = await response.json();
        uploadedPages.push({
          pageNumber: pages.length + i + 1,
          imageUrl: data.url,
        });
      }

      setPages([...pages, ...uploadedPages]);
      toast.success(`${uploadedPages.length} изображения качени успешно`);
    } catch (error) {
      toast.error("Грешка при качване на изображения");
    } finally {
      setIsUploading(false);
    }
  };

  const removePage = (index: number) => {
    const newPages = pages.filter((_, i) => i !== index);
    // Renumber pages
    setPages(newPages.map((page, i) => ({ ...page, pageNumber: i + 1 })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !coverUrl) {
      toast.error("Моля, попълнете заглавието и качете корица");
      return;
    }

    setIsLoading(true);

    try {
      const url = initialData
        ? `/api/magazines/${initialData.id}`
        : "/api/magazines";
      const method = initialData ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
          coverUrl,
          publishDate,
          archiveDate,
          pages: initialData ? undefined : pages,
        }),
      });

      if (!response.ok) throw new Error("Failed to save magazine");

      const magazine = await response.json();

      // If updating and pages changed, update them separately
      if (initialData && pages.length > 0) {
        await fetch(`/api/magazines/${magazine.id}/pages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pages }),
        });
      }

      toast.success(initialData ? "Списанието е обновено" : "Списанието е създадено");
      router.push("/admin/magazines");
      router.refresh();
    } catch (error) {
      toast.error("Грешка при запазване на списанието");
    } finally {
      setIsLoading(false);
    }
  };

  const handleArchiveToggle = async () => {
    if (!initialData) return;
    
    const isArchiving = !initialData.isArchived;
    const confirmMessage = isArchiving
      ? "Сигурни ли сте, че искате да архивирате това списание?"
      : "Сигурни ли сте, че искате да възстановите това списание от архива?";
    
    if (!confirm(confirmMessage)) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/magazines/${initialData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isArchived: isArchiving }),
      });

      if (!response.ok) throw new Error("Failed to toggle archive status");

      toast.success(isArchiving ? "Списанието е архивирано" : "Списанието е възстановено от архива");
      router.push("/admin/magazines");
      router.refresh();
    } catch (error) {
      toast.error("Грешка при промяна на статуса");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!initialData) return;

    if (!confirm("Сигурни ли сте, че искате да изтриете това списание? Това действие е необратимо!")) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/magazines/${initialData.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete magazine");

      toast.success("Списанието е изтрито");
      router.push("/admin/magazines");
      router.refresh();
    } catch (error) {
      toast.error("Грешка при изтриване");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Archive Status Banner */}
      {initialData?.isArchived && (
        <Card className="border-amber-500 bg-amber-50 dark:bg-amber-950/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Archive className="h-5 w-5 text-amber-600 dark:text-amber-500" />
              <div>
                <p className="font-medium text-amber-900 dark:text-amber-100">
                  Това списание е архивирано
                </p>
                <p className="text-sm text-amber-700 dark:text-amber-200/80">
                  То не се показва в активните списания
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Basic Info */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Заглавие *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Пролетен брой 2026"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Кратко описание на списанието..."
                rows={4}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="publishDate">Дата и час на публикуване</Label>
                <Input
                  id="publishDate"
                  type="datetime-local"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="archiveDate">Дата и час на архивиране</Label>
                <Input
                  id="archiveDate"
                  type="datetime-local"
                  value={archiveDate}
                  onChange={(e) => setArchiveDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cover Upload */}
        <Card>
          <CardContent className="pt-6 space-y-4">
            <Label>Корица *</Label>
            {coverUrl ? (
              <div className="relative aspect-[3/4] w-full max-w-[200px] mx-auto">
                <Image
                  src={coverUrl}
                  alt="Cover preview"
                  fill
                  className="object-cover rounded-lg"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  className="absolute -top-2 -right-2 h-8 w-8"
                  onClick={() => setCoverUrl("")}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label
                className={cn(
                  "flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50 transition-colors",
                  isUploading && "pointer-events-none opacity-50"
                )}
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  {isUploading ? (
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  ) : (
                    <>
                      <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Кликнете за качване на корица
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        PNG, JPG, WEBP (max. 5MB)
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
      </div>

      {/* Pages Upload */}
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <Label>Страници ({pages.length})</Label>
            <div className="flex gap-2">
              <label>
                <Button type="button" variant="outline" size="sm" asChild disabled={isUploading}>
                  <span>
                    <FileImage className="h-4 w-4 mr-2" />
                    Качи изображения
                  </span>
                </Button>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  multiple
                  onChange={handleImagePagesUpload}
                  disabled={isUploading}
                />
              </label>
              <label>
                <Button type="button" variant="outline" size="sm" asChild disabled={isUploading}>
                  <span>
                    <FilePlus className="h-4 w-4 mr-2" />
                    Качи PDF
                  </span>
                </Button>
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf"
                  onChange={handlePdfUpload}
                  disabled={isUploading}
                />
              </label>
            </div>
          </div>

          {isUploading && (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Качване...</span>
            </div>
          )}

          {pages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {pages.map((page, index) => (
                <div key={index} className="relative group">
                  <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted">
                    <Image
                      src={page.imageUrl}
                      alt={`Page ${page.pageNumber}`}
                      fill
                      className="object-cover"
                      sizes="100px"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removePage(index)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                  <p className="text-xs text-center mt-1 text-muted-foreground">
                    {page.pageNumber}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            !isUploading && (
              <div className="text-center py-8 text-muted-foreground">
                <p>Няма качени страници</p>
                <p className="text-sm mt-1">
                  Качете PDF файл или отделни изображения
                </p>
              </div>
            )
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col gap-4">
        <div className="flex gap-4">
          <Button type="submit" disabled={isLoading || isUploading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Запазване...
              </>
            ) : initialData ? (
              "Обнови списание"
            ) : (
              "Създай списание"
            )}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isLoading}
          >
            Отказ
          </Button>
        </div>

        {/* Danger Zone - Only for existing magazines */}
        {initialData && (
          <Card className="border-destructive/50">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-destructive mb-1">
                    Опасна зона
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Необратими действия върху списанието
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  <Button
                    type="button"
                    variant={initialData.isArchived ? "default" : "outline"}
                    onClick={handleArchiveToggle}
                    disabled={isLoading}
                    className="gap-2"
                  >
                    <Archive className="h-4 w-4" />
                    {initialData.isArchived ? "Възстанови от архива" : "Архивирай списанието"}
                  </Button>
                  
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleDelete}
                    disabled={isLoading}
                    className="gap-2"
                  >
                    <Trash2 className="h-4 w-4" />
                    Изтрий списанието
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </form>
  );
}

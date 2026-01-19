import { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { bg } from "date-fns/locale";
import { ArrowLeft, Calendar, User, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArticleContent } from "@/components/articles";
import prisma from "@/lib/prisma";
import { ArticleCategory } from "@prisma/client";

interface PageProps {
  params: Promise<{ slug: string }>;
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

// Demo article content
const demoContent = `
<p>Новият учебен семестър стартира с много вълнуващи инициативи, организирани от Общинския младежки съвет. Екипът ни работи усилено през последните седмици, за да подготви поредица от събития и проекти, които ще направят този семестър незабравим.</p>

<h2>Какво ни очаква?</h2>

<p>Планирали сме разнообразни дейности, които ще задоволят интересите на всички ученици:</p>

<ul>
  <li><strong>Образователни работилници</strong> - практически сесии по различни теми</li>
  <li><strong>Социални каузи</strong> - възможности за доброволчество и помощ на нуждаещите се</li>
  <li><strong>Спортни събития</strong> - турнири и състезания между класовете</li>
  <li><strong>Творчески конкурси</strong> - възможност да покажете таланта си</li>
</ul>

<h2>Образователни работилници</h2>

<p>През този семестър ще проведем серия от образователни работилници, които ще ви помогнат да развиете нови умения и да задълбочите знанията си в различни области.</p>

<blockquote>
  <p>"Вярваме, че образованието е ключът към успеха. Искаме да предоставим на всеки младеж възможността да учи и расте." - Председател на ОМС</p>
</blockquote>

<h2>Как да се включите?</h2>

<p>Ако искате да станете част от нашите инициативи, можете да се свържете с нас по следните начини:</p>

<ol>
  <li>Посетете офиса на Младежкия съвет</li>
  <li>Пишете ни на имейл</li>
  <li>Следете социалните ни мрежи за актуални новини</li>
</ol>

<p>Очакваме ви с нетърпение!</p>
`;

// Demo data
const demoArticle = {
  id: "demo-1",
  title: "Новият учебен семестър започна с много инициативи",
  slug: "noviyat-uchen-semestar-zapochna",
  content: demoContent,
  excerpt: "Младежкият съвет организира поредица от интересни събития за всички младежи.",
  coverImage: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=600&fit=crop",
  category: "NEWS" as ArticleCategory,
  published: true,
  publishedAt: new Date("2026-01-10"),
  author: { name: "Редакция" },
};

async function getArticle(slug: string) {
  try {
    const article = await prisma.article.findUnique({
      where: { slug, published: true },
      include: { author: { select: { name: true } } },
    });
    return article;
  } catch {
    // Return demo article for demo slugs
    if (slug === "noviyat-uchen-semestar-zapochna" || 
        slug === "kak-da-se-podgotvim-za-izpitite" ||
        slug === "intervyu-s-direktora") {
      return { ...demoArticle, slug };
    }
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    return {
      title: "Статията не е намерена",
    };
  }

  return {
    title: article.title,
    description: article.excerpt || `Прочети статията "${article.title}" на Общинския младежки съвет`,
    openGraph: {
      title: article.title,
      description: article.excerpt || `Прочети статията "${article.title}"`,
      type: "article",
      publishedTime: article.publishedAt?.toISOString(),
      authors: [article.author.name],
      images: article.coverImage ? [article.coverImage] : [],
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  return (
    <article className="py-8 sm:py-12">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Back button */}
        <Button asChild variant="ghost" size="sm" className="gap-1 mb-6 -ml-2">
          <Link href="/articles">
            <ArrowLeft className="h-4 w-4" />
            Назад към статиите
          </Link>
        </Button>

        {/* Article Header */}
        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <Badge
              variant="secondary"
              className={categoryColors[article.category]}
            >
              {categoryLabels[article.category]}
            </Badge>
            {article.publishedAt && (
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <time dateTime={article.publishedAt.toISOString()}>
                  {format(new Date(article.publishedAt), "d MMMM yyyy", { locale: bg })}
                </time>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>{article.author.name}</span>
            </div>
          </div>

          <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-4 text-xl text-muted-foreground">
              {article.excerpt}
            </p>
          )}
        </header>

        {/* Cover Image */}
        {article.coverImage && (
          <div className="relative aspect-[2/1] overflow-hidden rounded-2xl mb-10">
            <Image
              src={article.coverImage}
              alt={article.title}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 896px) 100vw, 896px"
            />
          </div>
        )}

        {/* Article Content */}
        <ArticleContent content={article.content} />

        {/* Footer */}
        <Separator className="my-10" />

        <footer className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            Публикувано от <span className="font-medium text-foreground">{article.author.name}</span>
            {article.publishedAt && (
              <> на {format(new Date(article.publishedAt), "d MMMM yyyy", { locale: bg })}</>
            )}
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/articles">Виж още статии</Link>
          </Button>
        </footer>
      </div>
    </article>
  );
}

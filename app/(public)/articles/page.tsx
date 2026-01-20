import { Metadata } from "next";
import { ArticleCard } from "@/components/articles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import prisma from "@/lib/prisma";
import { ArticleCategory } from "@prisma/client";

export const metadata: Metadata = {
  title: "Статии",
  description: "Новини, блог постове и влог съдържание от Общинския младежки съвет",
};

async function getArticles(category?: ArticleCategory) {
  const now = new Date();
  const where: any = { 
    published: true,
    publishedAt: { lte: now } // Show only published articles
  };
  if (category) {
    where.category = category;
  }

  const articles = await prisma.article.findMany({
    where,
    orderBy: { publishedAt: "desc" },
    include: { author: { select: { name: true } } },
  });

  return articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    coverImage: a.coverImage,
    category: a.category,
    publishedAt: a.publishedAt,
    authorName: a.author.name,
  }));
}

const categoryLabels: Record<string, string> = {
  all: "Всички",
  NEWS: "Новини",
  BLOG: "Блог",
  VLOG: "Влог",
};

export default async function ArticlesPage() {
  let allArticles: Awaited<ReturnType<typeof getArticles>>;

  try {
    allArticles = await getArticles();
  } catch (error) {
    return <ErrorMessage />;
  }

  const newsArticles = allArticles.filter((a) => a.category === "NEWS");
  const blogArticles = allArticles.filter((a) => a.category === "BLOG");
  const vlogArticles = allArticles.filter((a) => a.category === "VLOG");

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
            Статии
          </h1>
          <p className="mt-2 text-muted-foreground">
            Новини, блог постове и влог съдържание
          </p>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="mb-8 w-full justify-start overflow-x-auto">
            <TabsTrigger value="all">Всички ({allArticles.length})</TabsTrigger>
            <TabsTrigger value="news">Новини ({newsArticles.length})</TabsTrigger>
            <TabsTrigger value="blog">Блог ({blogArticles.length})</TabsTrigger>
            <TabsTrigger value="vlog">Влог ({vlogArticles.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <ArticleGrid articles={allArticles} />
          </TabsContent>

          <TabsContent value="news">
            <ArticleGrid articles={newsArticles} emptyMessage="Няма публикувани новини." />
          </TabsContent>

          <TabsContent value="blog">
            <ArticleGrid articles={blogArticles} emptyMessage="Няма публикувани блог постове." />
          </TabsContent>

          <TabsContent value="vlog">
            <ArticleGrid articles={vlogArticles} emptyMessage="Няма публикувано влог съдържание." />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

interface ArticleData {
  slug: string;
  title: string;
  excerpt?: string | null;
  coverImage?: string | null;
  category: ArticleCategory;
  publishedAt: Date | null;
  authorName?: string;
}

function ArticleGrid({
  articles,
  emptyMessage = "Няма публикувани статии.",
}: {
  articles: ArticleData[];
  emptyMessage?: string;
}) {
  if (articles.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  // Featured article (first one)
  const featured = articles[0];
  const rest = articles.slice(1);

  return (
    <div className="space-y-8">
      {/* Featured */}
      <ArticleCard
        slug={featured.slug}
        title={featured.title}
        excerpt={featured.excerpt}
        coverImage={featured.coverImage}
        category={featured.category}
        publishedAt={featured.publishedAt}
        authorName={featured.authorName}
        featured
      />

      {/* Grid */}
      {rest.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((article) => (
            <ArticleCard
              key={article.slug}
              slug={article.slug}
              title={article.title}
              excerpt={article.excerpt}
              coverImage={article.coverImage}
              category={article.category}
              publishedAt={article.publishedAt}
              authorName={article.authorName}
            />
          ))}
        </div>
      )}
    </div>
  );
}

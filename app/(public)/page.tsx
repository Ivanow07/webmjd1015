import Link from "next/link";
import { ArrowRight, BookOpen, FileText, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MagazineCard } from "@/components/magazines";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import prisma from "@/lib/prisma";
import { autoArchiveMagazines } from "@/lib/auto-archive";

async function getMagazines() {
  const now = new Date();
  
  // Auto-archive magazines that have passed their archiveDate
  await autoArchiveMagazines();
  
  const magazines = await prisma.magazine.findMany({
    where: { 
      isArchived: false,
      publishDate: { lte: now } // Show only published magazines
    },
    orderBy: { publishDate: "desc" },
    take: 3,
    include: { _count: { select: { pages: true } } },
  });
  return magazines.map((m) => ({
    id: m.id,
    title: m.title,
    coverUrl: m.coverUrl,
    publishDate: m.publishDate,
    pageCount: m._count.pages,
    isArchived: m.isArchived,
  }));
}

export default async function HomePage() {
  let magazines: Awaited<ReturnType<typeof getMagazines>>;
  
  try {
    magazines = await getMagazines();
  } catch (error) {
    return <ErrorMessage />;
  }

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-5" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Общински{" "}
              <span className="text-primary">младежки съвет</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
              Място, където младежкият глас има значение. Списания, статии и 
              инициативи, създадени от младежи за младежи.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button asChild size="lg" className="gap-2">
                <Link href="/magazines">
                  <BookOpen className="h-5 w-5" />
                  Разгледай списанията
                </Link>
              </Button>
            </div>
          </div>
        </div>
        {/* Decorative elements */}
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-secondary/10 blur-3xl" />
      </section>

      {/* Features Section */}
      <section className="border-y border-border/40 bg-muted/20">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BookOpen className="h-6 w-6" />
              </div>
              <div>
                <p className="font-serif text-2xl font-bold">{magazines.length}+</p>
                <p className="text-sm text-muted-foreground">Активни списания</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Archive className="h-6 w-6" />
              </div>
              <div>
                <p className="font-serif text-2xl font-bold">∞</p>
                <p className="text-sm text-muted-foreground">Архивирани броеве</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Magazines Section */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                Последни списания
              </h2>
              <p className="mt-2 text-muted-foreground">
                Разгледай най-новите ни издания
              </p>
            </div>
            <Button asChild variant="ghost" className="hidden gap-1 sm:flex">
              <Link href="/magazines">
                Всички списания
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {magazines.map((magazine) => (
              <MagazineCard
                key={magazine.id}
                id={magazine.id}
                title={magazine.title}
                coverUrl={magazine.coverUrl}
                publishDate={magazine.publishDate}
                pageCount={magazine.pageCount}
                isArchived={magazine.isArchived}
              />
            ))}
          </div>
          <div className="mt-8 flex justify-center sm:hidden">
            <Button asChild variant="outline" className="gap-1">
              <Link href="/magazines">
                Всички списания
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Articles Section - Temporarily disabled, code kept for future use */}
      {/* <section className="border-t border-border/40 bg-muted/20 py-16 sm:py-24">
        ... Article section code ...
      </section> */}

      {/* CTA Section
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-16 sm:px-16 sm:py-24">
            <div className="relative z-10 mx-auto max-w-2xl text-center">
              <h2 className="font-serif text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
                Искаш да участваш?
              </h2>
              <p className="mt-4 text-lg text-primary-foreground/80">
                Свържи се с нас, ако искаш да станеш част от екипа или да 
                предложиш тема за следващото списание.
              </p>
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="mt-8"
              >
                <Link href="/contact">Свържи се с нас</Link>
              </Button>
            </div>
            <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          </div>
        </div>
      </section> */}
    </div>
  );
}

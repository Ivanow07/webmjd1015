import { Metadata } from "next";
import Link from "next/link";
import { BookOpen, FileText, Users, Plus, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Табло | Админ",
};

async function getStats() {
  try {
    const [magazinesCount, articlesCount, usersCount] = await Promise.all([
      prisma.magazine.count(),
      prisma.article.count(),
      prisma.user.count(),
    ]);
    return { magazinesCount, articlesCount, usersCount };
  } catch {
    return { magazinesCount: 0, articlesCount: 0, usersCount: 0 };
  }
}

async function getRecentActivity() {
  try {
    const [recentMagazines, recentArticles] = await Promise.all([
      prisma.magazine.findMany({
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, title: true, createdAt: true },
      }),
      prisma.article.findMany({
        orderBy: { createdAt: "desc" },
        take: 3,
        select: { id: true, title: true, slug: true, createdAt: true, published: true },
      }),
    ]);
    return { recentMagazines, recentArticles };
  } catch {
    return { recentMagazines: [], recentArticles: [] };
  }
}

export default async function AdminDashboard() {
  const session = await auth();
  const stats = await getStats();
  const activity = await getRecentActivity();

  const statCards = [
    {
      title: "Списания",
      value: stats.magazinesCount,
      icon: BookOpen,
      href: "/admin/magazines",
      color: "text-blue-600 bg-blue-100 dark:bg-blue-900/30",
    },
    {
      title: "Статии",
      value: stats.articlesCount,
      icon: FileText,
      href: "/admin/articles",
      color: "text-green-600 bg-green-100 dark:bg-green-900/30",
    },
    {
      title: "Потребители",
      value: stats.usersCount,
      icon: Users,
      href: "/admin/users",
      color: "text-purple-600 bg-purple-100 dark:bg-purple-900/30",
      superAdminOnly: true,
    },
  ];

  const filteredStats = statCards.filter(
    (stat) => !stat.superAdminOnly || session?.user?.role === "SUPER_ADMIN"
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-serif text-3xl font-bold tracking-tight">Табло</h1>
        <p className="mt-1 text-muted-foreground">
          Добре дошли, {session?.user.name}!
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredStats.map((stat) => (
          <Link key={stat.title} href={stat.href}>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <div className={`rounded-lg p-2 ${stat.color}`}>
                  <stat.icon className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Бързи действия</CardTitle>
            <CardDescription>Създайте ново съдържание</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button asChild variant="outline" className="justify-start gap-2">
              <Link href="/admin/magazines/new">
                <Plus className="h-4 w-4" />
                Ново списание
              </Link>
            </Button>
            <Button asChild variant="outline" className="justify-start gap-2">
              <Link href="/admin/articles/new">
                <Plus className="h-4 w-4" />
                Нова статия
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Последна активност</CardTitle>
            <CardDescription>Скорошни добавяния</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activity.recentMagazines.slice(0, 2).map((magazine) => (
                <div
                  key={magazine.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate max-w-[180px]">{magazine.title}</span>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/admin/magazines/${magazine.id}`}>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              ))}
              {activity.recentArticles.slice(0, 2).map((article) => (
                <div
                  key={article.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="truncate max-w-[180px]">{article.title}</span>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/admin/articles/${article.id}`}>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              ))}
              {activity.recentMagazines.length === 0 &&
                activity.recentArticles.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Няма скорошна активност
                  </p>
                )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

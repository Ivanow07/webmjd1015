import { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { bg } from "date-fns/locale";
import { Plus, Users, Edit, Trash2, Shield, ShieldCheck } from "lucide-react";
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
import { auth } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Потребители | Админ",
};

async function getUsers() {
  try {
    return await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: { select: { articles: true } },
      },
    });
  } catch {
    return [];
  }
}

export default async function AdminUsersPage() {
  const session = await auth();

  // Only super admins can access this page
  if (session?.user?.role !== "SUPER_ADMIN") {
    redirect("/admin");
  }

  const users = await getUsers();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">
            Потребители
          </h1>
          <p className="mt-1 text-muted-foreground">
            Управление на администраторските акаунти
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/users/new">
            <Plus className="mr-2 h-4 w-4" />
            Нов потребител
          </Link>
        </Button>
      </div>

      {/* Table */}
      {users.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Име</TableHead>
                  <TableHead>Имейл</TableHead>
                  <TableHead>Роля</TableHead>
                  <TableHead>Статии</TableHead>
                  <TableHead>Създаден</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell>
                      {user.role === "SUPER_ADMIN" ? (
                        <Badge className="gap-1 bg-primary">
                          <ShieldCheck className="h-3 w-3" />
                          Супер админ
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="gap-1">
                          <Shield className="h-3 w-3" />
                          Админ
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>{user._count.articles}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {format(new Date(user.createdAt), "d MMM yyyy", {
                        locale: bg,
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button asChild variant="ghost" size="icon">
                          <Link href={`/admin/users/${user.id}`}>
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
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Няма потребители</p>
            <p className="text-muted-foreground mb-4">
              Създайте първия администратор
            </p>
            <Button asChild>
              <Link href="/admin/users/new">
                <Plus className="mr-2 h-4 w-4" />
                Нов потребител
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

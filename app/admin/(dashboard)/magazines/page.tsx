import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { bg } from "date-fns/locale";
import { Plus, BookOpen, Archive, Edit, Trash2, Eye } from "lucide-react";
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
import { autoArchiveMagazines } from "@/lib/auto-archive";

export const metadata: Metadata = {
  title: "Списания | Админ",
};

async function getMagazines() {
  try {
    // Auto-archive magazines that have passed their archiveDate
    await autoArchiveMagazines();
    
    return await prisma.magazine.findMany({
      orderBy: { publishDate: "desc" },
      include: { _count: { select: { pages: true } } },
    });
  } catch {
    return [];
  }
}

export default async function AdminMagazinesPage() {
  const magazines = await getMagazines();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight">Списания</h1>
          <p className="mt-1 text-muted-foreground">
            Управление на младежките списания
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/magazines/new">
            <Plus className="mr-2 h-4 w-4" />
            Ново списание
          </Link>
        </Button>
      </div>

      {/* Table */}
      {magazines.length > 0 ? (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Корица</TableHead>
                  <TableHead>Заглавие</TableHead>
                  <TableHead>Страници</TableHead>
                  <TableHead>Публикувано</TableHead>
                  <TableHead>Архивиране</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {magazines.map((magazine) => (
                  <TableRow key={magazine.id}>
                    <TableCell>
                      <div className="relative h-16 w-12 overflow-hidden rounded bg-muted">
                        <Image
                          src={magazine.coverUrl}
                          alt={magazine.title}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {magazine.title}
                    </TableCell>
                    <TableCell>{magazine._count.pages}</TableCell>
                    <TableCell>
                      {format(new Date(magazine.publishDate), "d MMM yyyy", {
                        locale: bg,
                      })}
                    </TableCell>
                    <TableCell>
                      {format(new Date(magazine.archiveDate), "d MMM yyyy", {
                        locale: bg,
                      })}
                    </TableCell>
                    <TableCell>
                      {magazine.isArchived ? (
                        <Badge variant="secondary">
                          <Archive className="mr-1 h-3 w-3" />
                          Архивирано
                        </Badge>
                      ) : (
                        <Badge variant="default">
                          <BookOpen className="mr-1 h-3 w-3" />
                          Активно
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button asChild variant="ghost" size="icon">
                          <Link href={`/magazines/${magazine.id}`} target="_blank">
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>
                        <Button asChild variant="ghost" size="icon">
                          <Link href={`/admin/magazines/${magazine.id}`}>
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
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium">Няма списания</p>
            <p className="text-muted-foreground mb-4">
              Създайте първото си списание
            </p>
            <Button asChild>
              <Link href="/admin/magazines/new">
                <Plus className="mr-2 h-4 w-4" />
                Ново списание
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

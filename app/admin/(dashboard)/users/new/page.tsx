"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export default function NewUserPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"ADMIN" | "SUPER_ADMIN">("ADMIN");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !email || !password) {
      toast.error("Моля, попълнете всички полета");
      return;
    }

    if (password.length < 6) {
      toast.error("Паролата трябва да е поне 6 символа");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to create user");
      }

      toast.success("Потребителят е създаден успешно");
      router.push("/admin/users");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message || "Грешка при създаване на потребител");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button asChild variant="ghost" size="sm" className="gap-1 mb-4 -ml-2">
          <Link href="/admin/users">
            <ArrowLeft className="h-4 w-4" />
            Назад
          </Link>
        </Button>
        <h1 className="font-serif text-3xl font-bold tracking-tight">
          Нов потребител
        </h1>
        <p className="mt-1 text-muted-foreground">
          Създайте нов администраторски акаунт
        </p>
      </div>

      {/* Form */}
      <Card className="max-w-xl">
        <CardHeader>
          <CardTitle>Информация за потребителя</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Име *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Име Фамилия"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Имейл *</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Парола *</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 6 символа"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Роля</Label>
              <Select
                value={role}
                onValueChange={(value) => setRole(value as "ADMIN" | "SUPER_ADMIN")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Админ</SelectItem>
                  <SelectItem value="SUPER_ADMIN">Супер админ</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Супер админите могат да управляват други потребители
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Създаване...
                  </>
                ) : (
                  "Създай потребител"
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
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

import { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MagazineForm } from "@/components/admin";

export const metadata: Metadata = {
  title: "Ново списание | Админ",
};

export default function NewMagazinePage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Button asChild variant="ghost" size="sm" className="gap-1 mb-4 -ml-2">
          <Link href="/admin/magazines">
            <ArrowLeft className="h-4 w-4" />
            Назад
          </Link>
        </Button>
        <h1 className="font-serif text-3xl font-bold tracking-tight">
          Ново списание
        </h1>
        <p className="mt-1 text-muted-foreground">
          Създайте ново ученическо списание
        </p>
      </div>

      {/* Form */}
      <MagazineForm />
    </div>
  );
}

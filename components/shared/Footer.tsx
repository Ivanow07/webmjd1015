import Link from "next/link";
import { BookOpen, Mail, MapPin } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const footerLinks = {
  navigation: [
    { name: "Начало", href: "/" },
    { name: "Списания", href: "/magazines" },
    // { name: "Статии", href: "/articles" },
    { name: "Архив", href: "/magazines/archive" },
  ],
  resources: [
    { name: "За нас", href: "/about" },
    { name: "Контакти", href: "/contact" },
  ],
};

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/40 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <p className="font-serif text-lg font-semibold tracking-tight">
                Общински Младежки съвет
                </p>
              </div>
            </Link>
            <p className="mt-4 max-w-md text-sm text-muted-foreground">
              Официален сайт на Общински младежки съвет. Тук публикуваме 
              младежки списания, статии и новини за младежите.
            </p>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>contact@suvet.bg</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>България</span>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-sm font-semibold">Навигация</h3>
            <ul className="mt-4 space-y-3">
              {footerLinks.navigation.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-semibold">Ресурси</h3>
            <ul className="mt-4 space-y-3">
              {footerLinks.resources.map((item) => (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            &copy; {currentYear} Общински Младежки съвет. Всички права запазени.
          </p>
          <p className="text-xs text-muted-foreground">
            Създаден с ❤️ за учениците
            От Ivanoweca07
          </p>
        </div>
      </div>
    </footer>
  );
}

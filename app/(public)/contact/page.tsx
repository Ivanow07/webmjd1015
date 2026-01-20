import { Metadata } from "next";
import { Mail, MapPin, Clock, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Контакти",
  description: "Свържете се с Общинския младежки съвет - имейл, адрес и форма за контакт",
};

const contactInfo = [
  {
    icon: Mail,
    title: "Имейл",
    value: "contact@suvet.bg",
    description: "Пишете ни по всяко време",
  },
  {
    icon: MapPin,
    title: "Адрес",
    value: "България",
    description: "Общински младежки съвет",
  },
  {
    icon: Clock,
    title: "Работно време",
    value: "Пон - Пет",
    description: "9:00 - 17:00",
  },
];

export default function ContactPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center mb-12">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">
            Свържете се с нас
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Имате въпрос, идея или предложение? Ще се радваме да чуем от вас!
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Contact Info */}
          <div className="space-y-6">
            {contactInfo.map((info) => (
              <Card key={info.title}>
                <CardContent className="flex items-start gap-4 pt-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <info.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium">{info.title}</p>
                    <p className="text-lg font-semibold">{info.value}</p>
                    <p className="text-sm text-muted-foreground">
                      {info.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Contact Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Изпратете съобщение</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Име</Label>
                    <Input id="name" placeholder="Вашето име" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Имейл</Label>
                    <Input id="email" type="email" placeholder="your@email.com" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Тема</Label>
                  <Input id="subject" placeholder="Относно какво се свързвате с нас" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Съобщение</Label>
                  <Textarea
                    id="message"
                    placeholder="Вашето съобщение..."
                    rows={6}
                  />
                </div>

                <Button type="submit" className="w-full sm:w-auto gap-2">
                  <Send className="h-4 w-4" />
                  Изпрати съобщение
                </Button>

                <p className="text-xs text-muted-foreground">
                  * Формата за контакт е демонстрационна. За реална комуникация,
                  моля използвайте имейла по-горе.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="mt-16">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-center mb-8">
            Често задавани въпроси
          </h2>
          <div className="grid gap-6 md:grid-cols-2 max-w-4xl mx-auto">
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">
                  Как мога да публикувам в списанието?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Свържете се с нас по имейл с вашата идея за статия или
                  творчество. Ще се свържем с вас за детайлите.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">
                  Мога ли да стана част от екипа?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Да! Винаги търсим мотивирани ученици. Изпратете ни кратко
                  представяне и какво бихте искали да правите.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">
                  Как се разпространяват списанията?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Списанията са достъпни онлайн на този сайт. Можете да ги
                  разглеждате безплатно по всяко време.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-2">
                  Организирате ли събития?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Да, организираме различни образователни и социални събития.
                  Следете секцията с новини за информация.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

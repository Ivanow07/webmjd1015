import { Metadata } from "next";
import { Users, Target, Heart, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "За нас",
  description: "Научете повече за Общинския младежки съвет - нашата мисия, цели и екип",
};

const values = [
  {
    icon: Users,
    title: "Общност",
    description:
      "Създаваме среда за сътрудничество, където всеки младежки глас има значение.",
  },
  {
    icon: Target,
    title: "Иновации",
    description:
      "Търсим нови начини да подобрим младежкия живот и образователния процес.",
  },
  {
    icon: Heart,
    title: "Ангажираност",
    description:
      "Ангажирани сме с каузи, които са важни за учениците и обществото.",
  },
  {
    icon: Award,
    title: "Качество",
    description:
      "Стремим се към високо качество във всичко, което правим - от списанията до събитията.",
  },
];

export default function AboutPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="mx-auto max-w-3xl text-center mb-16">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl">
            За нас
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
          Общински Младежки съвет е организация, създадена от ученици за
            ученици. Нашата мисия е да дадем глас на младите хора и да създадем
            платформа за изразяване на техните идеи и таланти.
          </p>
        </div>

        {/* Mission */}
        <div className="mb-16">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-16 items-center">
            <div>
              <h2 className="font-serif text-3xl font-bold tracking-tight mb-4">
                Нашата мисия
              </h2>
              <p className="text-muted-foreground mb-4">
                Вярваме, че всеки младеж има потенциал да промени света около
                себе си. Затова създадохме пространство, където идеите се
                превръщат в реалност.
              </p>
              <p className="text-muted-foreground mb-4">
                Чрез нашите списания и статии даваме възможност на млади автори
                да споделят своите мисли, творчество и виждания. Организираме
                събития, които обединяват учениците около важни каузи.
              </p>
              <p className="text-muted-foreground">
                Стремим се да бъдем мост между учениците и образователните
                институции, представяйки интересите и нуждите на младите хора.
              </p>
            </div>
            <div className="relative aspect-square lg:aspect-[4/3] rounded-2xl overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
              <div className="text-center p-8">
                <p className="font-serif text-6xl font-bold text-primary">ОМС</p>
                <p className="text-muted-foreground mt-2">
                  Общински младежки съвет
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="mb-16">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-center mb-8">
            Нашите ценности
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <Card key={value.title}>
                <CardContent className="pt-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                    <value.icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-serif text-lg font-semibold mb-2">
                    {value.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {value.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* What We Do */}
        <div className="bg-muted/30 rounded-3xl p-8 sm:p-12">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-center mb-8">
            Какво правим
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center">
              <p className="font-serif text-4xl font-bold text-primary mb-2">
                Списания
              </p>
              <p className="text-muted-foreground">
                Редовни издания с ученическо съдържание - статии, интервюта,
                творчество
              </p>
            </div>
            <div className="text-center">
              <p className="font-serif text-4xl font-bold text-primary mb-2">
                Събития
              </p>
              <p className="text-muted-foreground">
                Организиране на образователни и социални събития за ученици
              </p>
            </div>
            <div className="text-center">
              <p className="font-serif text-4xl font-bold text-primary mb-2">
                Каузи
              </p>
              <p className="text-muted-foreground">
                Участие в доброволчески инициативи и социално отговорни проекти
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { LuArrowRight, LuBookOpen, LuKeyRound, LuPalette, LuSchool, LuUsers } from "react-icons/lu";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const customizations = [
  {
    icon: LuPalette,
    title: "Your school's identity",
    description: "Use your own name, logo, and colors so students feel at home.",
  },
  {
    icon: LuBookOpen,
    title: "Your programs and courses",
    description: "Set up the subjects, levels, and lessons your school actually teaches.",
  },
  {
    icon: LuUsers,
    title: "Your students and teachers",
    description: "Give every student access, and let teachers follow their classes.",
  },
];

export function Schools() {
  return (
    <section id="schools" aria-labelledby="schools-title" className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6 md:pb-24">
      <div className="grid gap-10 rounded-2xl border bg-gradient-to-br from-gradient-from to-gradient-to p-8 sm:p-10 lg:grid-cols-2 lg:gap-14 lg:p-14">
        <div className="flex flex-col items-start gap-5">
          <Badge variant="outline">
            <LuSchool aria-hidden className="text-brand" />
            For schools
          </Badge>

          <h2 id="schools-title" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Make Learnwise your school&apos;s own assistant
          </h2>

          <p className="text-lg leading-relaxed text-muted-foreground">
            Learnwise can be customized for any school. Get access to the platform, shape it around your
            programs, and give your students a study supervisor built for them.
          </p>

          <div className="flex items-start gap-3 rounded-lg border bg-card/70 p-4">
            <LuKeyRound aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
            <p className="text-sm leading-relaxed">
              <span className="font-semibold">Any school can buy a license</span>{" "}
              <span className="text-muted-foreground">and start using Learnwise with all its students.</span>
            </p>
          </div>

          <Button asChild size="lg">
            <Link href="/license-unavailable">
              Get a license for your school <LuArrowRight aria-hidden />
            </Link>
          </Button>
        </div>

        <div className="flex flex-col justify-center gap-3">
          <p className="text-sm font-medium text-muted-foreground">What your school can customize</p>
          <ul className="flex flex-col gap-3">
            {customizations.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex items-start gap-4 rounded-xl border bg-card p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-brand">
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

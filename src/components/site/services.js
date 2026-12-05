import {
  LuClipboardCheck,
  LuRadio,
  LuFlaskConical,
  LuBot,
  LuBrain,
} from "react-icons/lu";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const services = [
  {
    icon: LuClipboardCheck,
    title: "Evaluation session",
    description: "Assess your current knowledge, identify strengths and gaps, and get a clear starting point for your learning.",
  },
  {
    icon: LuRadio,
    title: "Telecommunications modules",
    description: "Study a telecommunications module of your choice with focused lessons tailored to your learning goals.",
  },
  {
    icon: LuFlaskConical,
    title: "Hands-on lab access",
    description: "Practice what you learn with access to labs and practical exercises in telecommunications.",
  },
  {
    icon: LuBot,
    title: "Study chatbot",
    description: "Ask questions, get explanations, and receive help as you work through your lessons.",
  },
  {
    icon: LuBrain,
    title: "Quiz sessions",
    description: "Test your understanding with quiz sessions designed to reinforce key concepts and prepare you for exams.",
  },
];

export function Services() {
  return (
    <section id="services" className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 md:py-24">
      <div className="mb-12 max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Learn, practice, and assess</h2>
        <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
          Build telecommunications knowledge with guided study, practical labs, and support at every step.
        </p>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(({ icon: Icon, title, description }) => (
          <li key={title}>
            <Card className="h-full transition-colors duration-150 hover:border-ring/60">
              <CardHeader className="gap-3">
                <span className="grid size-11 place-items-center rounded-lg bg-secondary text-brand">
                  <Icon aria-hidden className="size-5" />
                </span>
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

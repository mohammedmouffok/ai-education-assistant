import Link from "next/link";
import { LuGraduationCap } from "react-icons/lu";

export function Logo({ href = "/" }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 rounded-md font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
        <LuGraduationCap className="size-5" aria-hidden />
      </span>
      <span className="text-lg">Learnwise</span>
    </Link>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useDashboardStore } from "@/store/use-dashboard-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen, Bookmark, Brain,
  CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp,
  Clock3, Command, Compass, FileText, Flame, GraduationCap, Headphones,
  LayoutDashboard, LifeBuoy, LogOut, MoreHorizontal, Play, Plus, Search,
  Settings2, Sparkles, Target, Users, Zap,
} from "lucide-react";

const courses = [
  { id: "design", title: "Introduction to UI/UX Design", category: "Design", lesson: "Lesson 08: Design systems", progress: 72, color: "bg-violet-500", light: "bg-violet-50", icon: "✳", next: "Continue learning", time: "12 min left" },
  { id: "math", title: "Mathematics: Calculus I", category: "Mathematics", lesson: "Lesson 12: Derivatives", progress: 45, color: "bg-sky-500", light: "bg-sky-50", icon: "∑", next: "Pick up where you left off", time: "24 min left" },
  { id: "psych", title: "Introduction to Psychology", category: "Science", lesson: "Lesson 06: How memory works", progress: 88, color: "bg-amber-500", light: "bg-amber-50", icon: "◉", next: "Almost at the finish line", time: "8 min left" },
];

const initialTasks = [
  { id: "quiz", title: "Complete the color theory quiz", course: "Introduction to UI/UX Design", time: "Today · 2:30 PM", color: "bg-violet-100 text-violet-700", icon: "✳" },
  { id: "reading", title: "Read chapter 5: Applications of derivatives", course: "Mathematics: Calculus I", time: "Today · 5:00 PM", color: "bg-sky-100 text-sky-700", icon: "∑" },
  { id: "notes", title: "Review your lecture notes", course: "Introduction to Psychology", time: "Tomorrow · 10:00 AM", color: "bg-amber-100 text-amber-700", icon: "◉" },
];

const navGroups = [
  { label: "LEARN", items: [["Overview", LayoutDashboard], ["My courses", BookOpen], ["Explore", Compass], ["Study groups", Users]] },
  { label: "YOUR SPACE", items: [["My schedule", CalendarDays], ["Saved items", Bookmark]] },
];

function SectionTitle({ children, action }) {
  return <div className="mb-4 flex items-center justify-between"><h2 className="text-[15px] font-semibold tracking-tight text-slate-900">{children}</h2>{action}</div>;
}

function Sidebar() {
  const { activeNav, setActiveNav } = useDashboardStore();
  return <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] flex-col border-r border-slate-200/80 bg-white px-4 lg:flex">
    <a href="#home" className="flex h-[76px] items-center gap-2.5 px-2 text-slate-900"><span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white"><GraduationCap size={21} /></span><span className="text-[17px] font-bold tracking-tight">learn<span className="text-indigo-600">wise</span></span></a>
    <button className="mb-6 flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-left hover:bg-slate-50"><div className="grid size-8 place-items-center rounded-lg bg-amber-100 text-sm font-bold text-amber-700">A</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-800">Alex Morgan</p><p className="text-[10px] text-slate-500">Student account</p></div><ChevronDown size={15} className="text-slate-400" /></button>
    <nav className="flex-1 space-y-6">{navGroups.map((group) => <div key={group.label}><p className="mb-2 px-3 text-[10px] font-bold tracking-[0.12em] text-slate-400">{group.label}</p><div className="space-y-1">{group.items.map(([label, Icon]) => <button key={label} onClick={() => setActiveNav(label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${activeNav === label ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}><Icon size={17} strokeWidth={1.8} />{label}{label === "Study groups" && <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">2</span>}</button>)}</div></div>)}
      <div><p className="mb-2 px-3 text-[10px] font-bold tracking-[0.12em] text-slate-400">SUPPORT</p><button onClick={() => setActiveNav("Help center")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-50"><CircleHelp size={17} />Help center</button><button onClick={() => setActiveNav("Settings")} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-slate-600 hover:bg-slate-50"><Settings2 size={17} />Settings</button></div>
    </nav>
    <div className="mb-4 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white"><span className="mb-3 grid size-8 place-items-center rounded-lg bg-white/15"><Sparkles size={17} /></span><p className="text-sm font-semibold">Your next big goal</p><p className="mt-1 text-[11px] leading-relaxed text-indigo-100">You’re 3 lessons away from your weekly target. Keep it up!</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20"><div className="h-full w-3/4 rounded-full bg-white" /></div><p className="mt-2 text-[10px] text-indigo-100">3 of 4 study hours</p></div>
    <div className="flex items-center justify-between border-t border-slate-100 py-4"><button className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-900"><LifeBuoy size={15} />Get help</button><button className="text-slate-400 hover:text-slate-700" aria-label="Sign out"><LogOut size={16} /></button></div>
  </aside>;
}

function Header() {
  const { query, setQuery } = useDashboardStore();
  return <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-[#f7f8fc]/90 px-5 backdrop-blur-md sm:px-8 xl:px-10"><div className="flex items-center gap-3"><div className="relative w-[min(38vw,340px)]"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search courses, lessons..." className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-16 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" /><kbd className="absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-1 text-[9px] text-slate-400 sm:flex"><Command size={10} />K</kbd></div></div><div className="flex items-center gap-2 sm:gap-4"><span className="hidden items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1.5 text-[11px] font-semibold text-orange-600 sm:flex"><Flame size={14} fill="currentColor" />7 day streak</span><button className="relative grid size-9 place-items-center rounded-xl text-slate-500 hover:bg-white" aria-label="Notifications"><Bell size={18} /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-rose-500 ring-2 ring-[#f7f8fc]" /></button><div className="grid size-9 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">AM</div></div></header>;
}

function CourseCard({ course }) {
  return <Card className="group overflow-hidden transition duration-200 hover:-translate-y-0.5 hover:shadow-md"><div className={`flex h-[112px] items-center justify-between ${course.light} px-5`}><span className={`grid size-12 place-items-center rounded-2xl ${course.color} text-[25px] font-bold text-white shadow-sm`}>{course.icon}</span><button className="grid size-8 place-items-center rounded-full bg-white/80 text-slate-500 hover:text-slate-900" aria-label="Course options"><MoreHorizontal size={18} /></button></div><CardContent className="p-4"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{course.category}</span><span className="text-[10px] font-semibold text-slate-500">{course.progress}%</span></div><h3 className="mb-1 truncate text-[13px] font-semibold text-slate-900">{course.title}</h3><p className="mb-4 truncate text-[11px] text-slate-500">{course.lesson}</p><Progress value={course.progress} indicatorClassName={course.color} /><div className="mt-3 flex items-center justify-between"><span className="text-[10px] text-slate-400">{course.time}</span><Button size="sm" variant="ghost" className="h-8 px-2 text-[11px] text-indigo-700">Continue <ArrowRight size={13} /></Button></div></CardContent></Card>;
}

function StudyChart() {
  const bars = [38, 58, 43, 78, 54, 92, 64];
  return <div className="pt-2"><div className="relative flex h-[147px] items-end justify-between gap-3 border-b border-slate-100 px-2 sm:gap-5">{[25, 50, 75].map((line) => <div key={line} className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-slate-100" style={{ bottom: `${line}%` }} />)}{bars.map((height, i) => <div key={i} className="z-[1] flex h-full flex-1 flex-col items-center justify-end gap-2"><div className={`w-full max-w-8 rounded-t-lg transition-colors ${i === 5 ? "bg-indigo-600" : "bg-indigo-100 hover:bg-indigo-200"}`} style={{ height: `${height}%` }} /><span className="pb-2 text-[10px] text-slate-400">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}</span></div>)}</div><div className="mt-3 flex items-center justify-between text-[10px] text-slate-400"><span>0h</span><span>2h</span><span>4h</span><span>6h</span></div></div>;
}

function TasksCard() {
  const { completedTasks, toggleTask } = useDashboardStore();
  return <Card><CardContent className="p-5"><div className="space-y-1">{initialTasks.map((task, index) => { const done = completedTasks.includes(task.id); return <div key={task.id} className={`flex items-start gap-3 rounded-xl px-2 py-3 ${index ? "border-t border-slate-100" : ""}`}><button onClick={() => toggleTask(task.id)} aria-label={done ? "Mark task incomplete" : "Mark task complete"} className={`mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-md border transition ${done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 hover:border-indigo-500"}`}>{done && <Check size={12} />}</button><span className={`grid size-8 shrink-0 place-items-center rounded-lg text-sm ${task.color}`}>{task.icon}</span><div className="min-w-0 flex-1"><p className={`truncate text-[11px] font-semibold ${done ? "text-slate-400 line-through" : "text-slate-800"}`}>{task.title}</p><p className="mt-1 truncate text-[10px] text-slate-400">{task.course}</p><span className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-slate-500"><Clock3 size={11} />{task.time}</span></div></div>; })}</div><button className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"><Plus size={14} />Add a task</button></CardContent></Card>;
}

export default function Home() {
  const { courseFilter, setCourseFilter, query, activeNav, setActiveNav } = useDashboardStore();
  const [date, setDate] = useState("");
  useEffect(() => {
    setDate(new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date()));
  }, []);
  const filteredCourses = useMemo(() => courses.filter((course) => (courseFilter === "All courses" || course.category === courseFilter) && `${course.title} ${course.category} ${course.lesson}`.toLowerCase().includes(query.toLowerCase())), [courseFilter, query]);

  return <div id="home" className="min-h-screen bg-[#f7f8fc] text-slate-900"><Sidebar /><div className="lg:pl-[248px]"><Header /><main className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 xl:px-10"><div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="mb-2 flex items-center gap-2 text-[11px] font-medium text-slate-400"><CalendarDays size={13} />{date}</div><h1 className="text-[26px] font-bold tracking-tight text-slate-900 sm:text-[30px]">Good morning, Alex <span className="inline-block origin-[70%_70%] animate-[wave_1.5s_ease-in-out_infinite]">👋</span></h1><p className="mt-1 text-[13px] text-slate-500">Ready to make today a little smarter? Here’s your learning overview.</p></div><Button onClick={() => setActiveNav("Explore")} className="self-start sm:self-auto"><Sparkles size={15} />Explore courses</Button></div>

      <section className="mb-7 grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">{[
        { title: "Learning hours", value: "18.5", suffix: "hrs", caption: "vs. last week", change: "+12.8%", up: true, icon: Clock3, color: "bg-indigo-50 text-indigo-600" },
        { title: "Courses in progress", value: "4", suffix: "courses", caption: "1 due this week", change: "On track", up: true, icon: BookOpen, color: "bg-sky-50 text-sky-600" },
        { title: "Lessons completed", value: "26", suffix: "lessons", caption: "vs. last week", change: "+8.2%", up: true, icon: Check, color: "bg-emerald-50 text-emerald-600" },
        { title: "Focus score", value: "92", suffix: "/ 100", caption: "vs. last week", change: "−2.4%", up: false, icon: Target, color: "bg-amber-50 text-amber-600" },
      ].map(({ title, value, suffix, caption, change, up, icon: Icon, color }) => <Card key={title}><CardContent className="p-4 sm:p-5"><div className="mb-4 flex items-center justify-between"><span className="text-[11px] font-medium text-slate-500 sm:text-xs">{title}</span><span className={`grid size-8 place-items-center rounded-lg ${color}`}><Icon size={16} /></span></div><div className="flex items-baseline gap-1.5"><span className="text-[25px] font-bold tracking-tight sm:text-[29px]">{value}</span><span className="text-[10px] text-slate-400">{suffix}</span></div><div className="mt-2 flex items-center gap-1 text-[10px]"><span className={`inline-flex items-center font-semibold ${up ? "text-emerald-600" : "text-rose-500"}`}>{up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{change}</span><span className="text-slate-400">{caption}</span></div></CardContent></Card>)}</section>

      <section className="mb-7"><SectionTitle action={<button onClick={() => setActiveNav("My courses")} className="flex items-center gap-1 text-[11px] font-semibold text-indigo-700 hover:text-indigo-900">View all <ArrowRight size={13} /></button>}>Your courses</SectionTitle><div className="mb-4 flex gap-2 overflow-x-auto pb-1">{["All courses", "Design", "Mathematics", "Science"].map((filter) => <button key={filter} onClick={() => setCourseFilter(filter)} className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[10px] font-semibold transition ${courseFilter === filter ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"}`}>{filter}</button>)}</div>{filteredCourses.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filteredCourses.map((course) => <CourseCard key={course.id} course={course} />)}</div> : <Card><CardContent className="p-8 text-center text-sm text-slate-500">No courses match “{query}”. Try a different search.</CardContent></Card>}</section>

      <section className="grid gap-5 xl:grid-cols-[1.35fr_1fr_0.9fr]"><div><SectionTitle action={<button className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-medium text-slate-600">This week <ChevronDown size={13} /></button>}>Study activity</SectionTitle><Card><CardContent className="p-5"><div className="mb-1 flex items-start justify-between"><div><p className="text-[10px] text-slate-400">Total study time</p><p className="mt-1 text-2xl font-bold tracking-tight">18h 30m <span className="text-xs font-medium text-slate-400">this week</span></p></div><span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-600"><ArrowUpRight size={12} />12.8%</span></div><StudyChart /></CardContent></Card></div>
        <div><SectionTitle action={<button aria-label="Task calendar" className="grid size-7 place-items-center rounded-lg text-slate-400 hover:bg-white"><MoreHorizontal size={17} /></button>}>Upcoming tasks <span className="ml-1 rounded-full bg-indigo-50 px-1.5 py-0.5 text-[9px] text-indigo-700">3</span></SectionTitle><TasksCard /></div>
        <div><SectionTitle>Quick study</SectionTitle><Card className="overflow-hidden"><div className="relative bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 p-5 text-white"><span className="absolute -right-3 -top-4 size-28 rounded-full border-[18px] border-white/10" /><span className="relative mb-5 grid size-10 place-items-center rounded-xl bg-white/15"><Brain size={21} /></span><p className="relative text-[10px] font-semibold uppercase tracking-wider text-indigo-200">Your AI study buddy</p><h3 className="relative mt-1 text-lg font-bold leading-snug">Need a hand with<br />something tricky?</h3><p className="relative mt-2 text-[11px] leading-relaxed text-indigo-100">Get a clear explanation, practice questions, or a quick summary.</p><Button className="relative mt-4 h-9 bg-white px-3 text-[11px] text-indigo-700 hover:bg-indigo-50"><Zap size={14} />Ask AI tutor <ArrowRight size={13} /></Button></div><div className="space-y-1 p-3"><button className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[10px] font-medium text-slate-600 hover:bg-slate-50"><span className="grid size-7 place-items-center rounded-lg bg-amber-50 text-amber-600"><FileText size={14} /></span>Summarize my notes <ChevronRight size={13} className="ml-auto text-slate-400" /></button><button className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[10px] font-medium text-slate-600 hover:bg-slate-50"><span className="grid size-7 place-items-center rounded-lg bg-emerald-50 text-emerald-600"><Headphones size={14} /></span>Listen to a lesson <ChevronRight size={13} className="ml-auto text-slate-400" /></button></div></Card></div>
      </section>

      <footer className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 py-5 text-[10px] text-slate-400 sm:flex-row"><span>© 2025 Learnwise · A little progress every day adds up.</span><div className="flex gap-4"><button className="hover:text-slate-700">Privacy</button><button className="hover:text-slate-700">Terms</button><button className="hover:text-slate-700">Feedback</button></div></footer>
    </main></div></div>;
}

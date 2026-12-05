"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LuArrowRight } from "react-icons/lu";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MODULES } from "@/lib/modules";
import { getQuizForModule } from "@/lib/session-content";
import { useSessionStore } from "@/store/use-session-store";

const MIN_AGE = 6;
const MAX_AGE = 99;

function validate(values) {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = "Enter your first name.";
  if (!values.lastName.trim()) errors.lastName = "Enter your last name.";
  const age = Number(values.age);
  if (!values.age) errors.age = "Enter your age.";
  else if (!Number.isInteger(age) || age < MIN_AGE || age > MAX_AGE)
    errors.age = `Enter an age between ${MIN_AGE} and ${MAX_AGE}.`;
  if (!values.module) errors.module = "Choose the module you want to study.";
  if (!values.sessionCode.trim()) errors.sessionCode = "Enter the session code for this module.";
  return errors;
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-red-700 dark:text-red-400">
      {message}
    </p>
  );
}

export function StartForm() {
  const router = useRouter();
  const setProfile = useSessionStore((s) => s.setProfile);

  const [values, setValues] = useState({ firstName: "", lastName: "", age: "", module: "", sessionCode: "" });
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const errors = validate(values);
  const showError = (field) => (touched[field] ? errors[field] : undefined);

  function update(field) {
    return (e) => setValues((v) => ({ ...v, [field]: e.target.value }));
  }

  function markTouched(field) {
    return () => setTouched((t) => ({ ...t, [field]: true }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setTouched({ firstName: true, lastName: true, age: true, module: true, sessionCode: true });
    if (Object.keys(errors).length > 0) {
      // Move focus to the first field with a problem.
      const first = ["firstName", "lastName", "age", "module", "sessionCode"].find((f) => errors[f]);
      document.getElementById(first)?.focus();
      return;
    }
    setSubmitting(true);
    setProfile({
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      age: Number(values.age),
      module: values.module,
      sessionCode: values.sessionCode.trim(),
    });
    setValues({ firstName: "", lastName: "", age: "", module: "", sessionCode: "" });
    setTouched({});
    router.push("/session");
  }

  return (
    <Card className="w-full max-w-lg gap-6 p-6 shadow-sm sm:p-8">
      <CardHeader>
        <CardTitle className="text-2xl tracking-tight">Tell us about you</CardTitle>
        <CardDescription className="text-base">
          Your supervisor uses this to start your study session.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="firstName">First name</Label>
              <Input
                id="firstName"
                name="firstName"
                autoComplete="given-name"
                value={values.firstName}
                onChange={update("firstName")}
                onBlur={markTouched("firstName")}
                aria-invalid={!!showError("firstName")}
                aria-describedby={showError("firstName") ? "firstName-error" : undefined}
              />
              <FieldError id="firstName-error" message={showError("firstName")} />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="lastName">Last name</Label>
              <Input
                id="lastName"
                name="lastName"
                autoComplete="family-name"
                value={values.lastName}
                onChange={update("lastName")}
                onBlur={markTouched("lastName")}
                aria-invalid={!!showError("lastName")}
                aria-describedby={showError("lastName") ? "lastName-error" : undefined}
              />
              <FieldError id="lastName-error" message={showError("lastName")} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="age">Age</Label>
            <Input
              id="age"
              name="age"
              type="number"
              inputMode="numeric"
              min={MIN_AGE}
              max={MAX_AGE}
              className="sm:max-w-40"
              value={values.age}
              onChange={update("age")}
              onBlur={markTouched("age")}
              aria-invalid={!!showError("age")}
              aria-describedby={showError("age") ? "age-error" : undefined}
            />
            <FieldError id="age-error" message={showError("age")} />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="module">Module you want to study</Label>
            <Select
              value={values.module}
              onValueChange={(val) => {
                setValues((v) => ({ ...v, module: val }));
                setTouched((t) => ({ ...t, module: true }));
              }}
              onOpenChange={(open) => {
                if (!open) setTouched((t) => ({ ...t, module: true }));
              }}
            >
              <SelectTrigger
                id="module"
                aria-invalid={!!showError("module")}
                aria-describedby={showError("module") ? "module-error" : undefined}
              >
                <SelectValue placeholder="Choose a module" />
              </SelectTrigger>
              <SelectContent>
                {MODULES.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError id="module-error" message={showError("module")} />
            {values.module && (
              <p className="text-xs text-muted-foreground">
                Module ID: <span className="font-mono font-medium text-foreground">{getQuizForModule(values.module).moduleId}</span> · {getQuizForModule(values.module).domain}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="sessionCode">Session code</Label>
            <Input
              id="sessionCode"
              name="sessionCode"
              autoComplete="off"
              placeholder="e.g. DOC-101"
              value={values.sessionCode}
              onChange={update("sessionCode")}
              onBlur={markTouched("sessionCode")}
              aria-invalid={!!showError("sessionCode")}
              aria-describedby={showError("sessionCode") ? "sessionCode-error" : undefined}
            />
            <FieldError id="sessionCode-error" message={showError("sessionCode")} />
          </div>

          <Button type="submit" size="lg" className="mt-2 w-full" disabled={submitting}>
            {submitting ? "Starting your session…" : "Start my session"}
            {!submitting && <LuArrowRight aria-hidden />}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

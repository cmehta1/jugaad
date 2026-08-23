"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { signInModerator } from "./actions";

export function PasscodeForm() {
  const [error, action, pending] = useActionState(signInModerator, null);

  return (
    <form action={action} className="surface-raised mx-auto max-w-sm rounded-card border border-line p-8">
      <h1 className="text-2xl">Moderation console</h1>
      <p className="mt-1 mb-6 text-sm text-muted">Enter the passcode to review submissions.</p>
      <Label htmlFor="passcode">Passcode</Label>
      <Input id="passcode" name="passcode" type="password" autoComplete="off" required />
      {error && <p className="mt-2 text-sm font-semibold text-rani">{error}</p>}
      <Button type="submit" size="lg" className="mt-5 w-full" disabled={pending}>
        {pending ? "Checking…" : "Open console"}
      </Button>
    </form>
  );
}

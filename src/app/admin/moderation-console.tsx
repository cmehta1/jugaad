"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { addAdmin, removeAdmin, signOutModerator } from "./actions";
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


/** Who else can open this console. */
export function AdminList({
  admins,
  me,
}: {
  admins: { email: string; added_by: string | null; created_at: string }[];
  me: string | null;
}) {
  const [error, action, pending] = useActionState(addAdmin, null);

  return (
    <section className="surface-raised mt-14 rounded-card border border-line p-6">
      <h2 className="text-xl">Moderators</h2>
      <p className="mt-1 text-sm text-muted">
        Anyone signed in with one of these email addresses can open this console. Add someone
        before they sign up and it will apply the moment they do.
      </p>

      <ul className="mt-5 divide-y divide-[var(--line)]">
        {admins.length === 0 && (
          <li className="py-3 text-sm text-muted">
            Nobody yet — you are in on the passcode. Add your own address so you stop needing it.
          </li>
        )}
        {admins.map((a) => (
          <li key={a.email} className="flex flex-wrap items-center gap-2 py-3">
            <span className="font-semibold">{a.email}</span>
            {a.email === me && (
              <span className="rounded-full bg-tota/15 px-2 py-0.5 text-xs font-bold text-tota">you</span>
            )}
            <span className="text-xs text-muted">added by {a.added_by ?? "—"}</span>
            <form action={removeAdmin} className="ml-auto">
              <input type="hidden" name="email" value={a.email} />
              <Button type="submit" variant="ghost" size="sm" className="text-rani">
                Remove
              </Button>
            </form>
          </li>
        ))}
      </ul>

      <form action={action} className="mt-5 flex flex-wrap items-end gap-2">
        <div className="min-w-0 flex-1">
          <Label htmlFor="email">Add a moderator</Label>
          <Input id="email" name="email" type="email" placeholder="someone@gmail.com" required />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add"}
        </Button>
      </form>
      {error && <p className="mt-2 text-sm font-semibold text-rani">{error}</p>}

      <form action={signOutModerator} className="mt-6 border-t border-line pt-4">
        <Button type="submit" variant="outline" size="sm">
          Forget the passcode on this device
        </Button>
      </form>
    </section>
  );
}


/**
 * Deleting is permanent and takes the uploaded media with it, so it asks
 * first. A server action cannot prompt, hence the client wrapper.
 */
export function DeleteButton({ title }: { title: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm(`Delete “${title}” permanently? This also removes its photos and cannot be undone.`)) {
          e.preventDefault();
        }
      }}
      className="h-9 rounded-full px-4 text-sm font-bold text-rani hover:bg-rani/10"
    >
      Delete
    </button>
  );
}

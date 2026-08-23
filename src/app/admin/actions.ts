"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/server";

const COOKIE = "jugaad_admin";

export async function isModerator() {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) return false;
  return (await cookies()).get(COOKIE)?.value === passcode;
}

export async function signInModerator(_prev: string | null, formData: FormData) {
  const entered = String(formData.get("passcode") ?? "");
  const passcode = process.env.ADMIN_PASSCODE;

  if (!passcode) return "ADMIN_PASSCODE is not set on the server.";
  if (entered !== passcode) return "That passcode is wrong.";

  (await cookies()).set(COOKIE, passcode, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 12,
    path: "/",
  });
  revalidatePath("/admin");
  return null;
}

export async function moderate(formData: FormData) {
  if (!(await isModerator())) throw new Error("Not authorised");

  const id = String(formData.get("id"));
  const status = String(formData.get("status"));
  if (!["approved", "rejected", "pending"].includes(status)) throw new Error("Bad status");

  const { error } = await supabaseAdmin().from("jugaads").update({ status }).eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
}

"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase/server";

const COOKIE = "jugaad_admin";

/** The signed-in account, if it is on the admins list. */
export async function currentAdmin(): Promise<string | null> {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  const email = data.user?.email?.toLowerCase();
  if (!email || data.user?.is_anonymous) return null;

  const { data: row } = await supabaseAdmin()
    .from("admins")
    .select("email")
    .eq("email", email)
    .maybeSingle();

  return row ? email : null;
}

/**
 * Two ways in, on purpose. The passcode is the bootstrap — it is how the first
 * person gets in on a fresh deployment, before any account is on the list.
 * After that, signing in with an authorised account is the everyday route.
 */
export async function isModerator() {
  const passcode = process.env.ADMIN_PASSCODE;
  if (passcode && (await cookies()).get(COOKIE)?.value === passcode) return true;
  return Boolean(await currentAdmin());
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

export async function signOutModerator() {
  (await cookies()).delete(COOKIE);
  revalidatePath("/admin");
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

/**
 * Permanent, and it takes the uploaded media with it — an orphaned object in
 * the bucket still counts against the 1 GB free tier forever.
 */
export async function removeJugaad(formData: FormData) {
  if (!(await isModerator())) throw new Error("Not authorised");

  const id = String(formData.get("id"));
  const admin = supabaseAdmin();

  const { data: row } = await admin
    .from("jugaads")
    .select("image_url, image_urls, video_url")
    .eq("id", id)
    .maybeSingle();

  if (row) {
    // Only our own bucket's objects; a seed jugaad's /seed/*.svg is bundled
    // with the app and must not be touched.
    const urls = [row.image_url, row.video_url, ...(row.image_urls ?? [])].filter(
      (u): u is string => Boolean(u) && String(u).includes("/jugaad-media/")
    );
    const paths = [...new Set(urls.map((u) => u.split("/jugaad-media/")[1]).filter(Boolean))];
    if (paths.length) await admin.storage.from("jugaad-media").remove(paths);
  }

  const { error } = await admin.from("jugaads").delete().eq("id", id);
  if (error) throw error;

  revalidatePath("/admin");
  revalidatePath("/");
}

// ---------------------------------------------------------------- admins

export async function listAdmins() {
  if (!(await isModerator())) throw new Error("Not authorised");
  const { data } = await supabaseAdmin()
    .from("admins")
    .select("email, added_by, created_at")
    .order("created_at", { ascending: true });
  return data ?? [];
}

export async function addAdmin(_prev: string | null, formData: FormData) {
  if (!(await isModerator())) return "Not authorised.";

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  // Deliberately permissive — this only decides who may open a console, and an
  // address that never signs in simply never matches anything.
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "That does not look like an email address.";

  const { error } = await supabaseAdmin()
    .from("admins")
    .upsert({ email, added_by: (await currentAdmin()) ?? "passcode" }, { onConflict: "email" });
  if (error) return error.message;

  revalidatePath("/admin");
  return null;
}

export async function removeAdmin(formData: FormData) {
  if (!(await isModerator())) throw new Error("Not authorised");

  const email = String(formData.get("email") ?? "").toLowerCase();
  const me = await currentAdmin();

  // Removing yourself while you are the only account admin would lock the
  // console to the passcode alone. Refuse it rather than repair it later.
  const { data: all } = await supabaseAdmin().from("admins").select("email");
  if (me && email === me && (all ?? []).length <= 1) {
    throw new Error("You are the only admin — add another before removing yourself.");
  }

  const { error } = await supabaseAdmin().from("admins").delete().eq("email", email);
  if (error) throw error;
  revalidatePath("/admin");
}

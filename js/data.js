// Supabase: Speicherort für alle Nutzerdaten.
// Angemeldet wird nur über Firebase – Supabase bekommt bei jeder Anfrage das Firebase-ID-Token
// und prüft es selbst („Third-Party Auth“). Die Zeilenregeln (RLS) lesen daraus die Nutzer-ID (sub).
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm";
import { supabaseConfig } from "./config.js";
import { auth } from "./firebase.js";

export const dataReady = Boolean(supabaseConfig.url && supabaseConfig.publishableKey && auth);

export const db = dataReady
  ? createClient(supabaseConfig.url, supabaseConfig.publishableKey, {
      accessToken: async () => (auth.currentUser ? auth.currentUser.getIdToken() : null),
    })
  : null;

/** Legt das Profil beim ersten Besuch an bzw. hält Name und E-Mail aktuell. */
export async function syncProfile(user) {
  if (!db) return null;
  const { data, error } = await db
    .from("profiles")
    .upsert(
      { id: user.uid, email: user.email, display_name: user.displayName || null },
      { onConflict: "id" }
    )
    .select()
    .single();
  if (error) throw error;
  return data;
}

import { configured, watchUser, logOut, rename, resendVerification, explain } from "./firebase.js";
import { dataReady, syncProfile } from "./data.js";

const $ = (s) => document.querySelector(s);
const planNames = { free: "Free", plus: "Plus", team: "Team" };

if (!configured) location.replace("anmelden.html");

watchUser(async (user) => {
  if (!user) { location.replace("anmelden.html?weiter=konto.html"); return; }

  const first = (user.displayName || "").split(" ")[0];
  $("#greetName").textContent = first ? `${first}.` : "du.";
  $("#nameForm").name.value = user.displayName || "";
  $("#email").value = user.email || "";
  $("#verify").hidden = user.emailVerified || user.providerData.some((p) => p.providerId === "google.com");
  document.body.dataset.state = "ready";

  // Nutzerdaten aus Supabase
  if (!dataReady) { $("#dataState").textContent = "Nutzerdaten-Speicher wird gerade eingerichtet."; return; }
  try {
    const profile = await syncProfile(user);
    const plan = planNames[profile.plan] || "Free";
    $("#planName").textContent = plan;
    $("#planLabel").textContent = plan;
    $("#since").textContent = `seit ${new Date(profile.created_at).toLocaleDateString("de-AT", { month: "long", year: "numeric" })}`;
    $("#dataState").textContent = "";
  } catch (err) {
    console.error(err);
    $("#dataState").textContent = "Dein Profil konnte gerade nicht geladen werden.";
  }
});

$("#nameForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = e.currentTarget.name.value.trim();
  const out = $("#nameMsg");
  try {
    await rename(name);
    const first = name.split(" ")[0];
    $("#greetName").textContent = first ? `${first}.` : "du.";
    if (dataReady) await syncProfile((await import("./firebase.js")).auth.currentUser);
    out.textContent = "Gespeichert";
  } catch (err) { out.textContent = explain(err); }
  setTimeout(() => (out.textContent = ""), 2500);
});

$("#resend").addEventListener("click", async (e) => {
  try { await resendVerification(); e.target.textContent = "Gesendet ✓"; }
  catch (err) { e.target.textContent = explain(err); }
});

$("#logout").addEventListener("click", async () => {
  await logOut();
  location.replace("index.html");
});

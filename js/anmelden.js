import { configured, watchUser, signIn, register, signInWithGoogle, resetPassword, explain } from "./firebase.js";

const $ = (s) => document.querySelector(s);
const form = $("#authForm");
const msg = $("#formMsg");
const submit = $("#submit");
const title = $("#authTitle");
const tabs = [...document.querySelectorAll(".seg button")];
const params = new URLSearchParams(location.search);
const next = params.get("weiter") || "konto.html";
let mode = params.get("modus") === "registrieren" ? "register" : "login";

const titles = {
  login: "Willkommen<br><em>zurück.</em>",
  register: "Schön, dass<br><em>du da bist.</em>",
};

function setMode(m) {
  mode = m;
  document.body.dataset.mode = m;
  tabs.forEach((t) => { const on = t.dataset.mode === m; t.classList.toggle("on", on); t.setAttribute("aria-selected", String(on)); });
  title.innerHTML = titles[m];
  title.classList.remove("swap"); void title.offsetWidth; title.classList.add("swap");
  submit.textContent = m === "login" ? "Anmelden" : "Konto erstellen";
  form.password.autocomplete = m === "login" ? "current-password" : "new-password";
  say("");
}
tabs.forEach((t) => t.addEventListener("click", () => setMode(t.dataset.mode)));
setMode(mode);

function say(text, kind = "error") { msg.textContent = text; msg.dataset.kind = kind; }
function busy(on) { submit.disabled = on; $("#google").disabled = on; form.classList.toggle("busy", on); }

if (!configured) {
  $("#setupNotice").hidden = false;
  busy(true);
}

// Schon angemeldet? Dann direkt weiter – außer mitten in der Registrierung,
// sonst ginge es weiter, bevor der Name gespeichert ist.
let registering = false;
watchUser((user) => { if (user && !registering) location.replace(next); });

$("#peek").addEventListener("click", (e) => {
  const show = form.password.type === "password";
  form.password.type = show ? "text" : "password";
  e.currentTarget.textContent = show ? "Verbergen" : "Zeigen";
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = form.email.value.trim();
  const pw = form.password.value;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return say("Das ist keine gültige E-Mail-Adresse.");
  if (mode === "register" && pw.length < 8) return say("Das Passwort braucht mindestens 8 Zeichen.");
  if (!pw) return say("Bitte gib dein Passwort ein.");
  busy(true); say("");
  try {
    if (mode === "login") await signIn(email, pw); // Weiterleitung übernimmt watchUser
    else {
      registering = true;
      await register(form.name.value.trim(), email, pw);
      location.replace(next);
    }
  } catch (err) {
    registering = false;
    say(explain(err)); busy(false);
    form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
  }
});

$("#google").addEventListener("click", async () => {
  busy(true); say("");
  try { await signInWithGoogle(); }
  catch (err) { say(explain(err)); busy(false); }
});

$("#forgot").addEventListener("click", async () => {
  const email = form.email.value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { form.email.focus(); return say("Gib zuerst deine E-Mail-Adresse ein – wir schicken dir dann einen Link."); }
  try { await resetPassword(email); say("Falls es ein Konto mit dieser Adresse gibt, ist der Link unterwegs. Schau in dein Postfach.", "ok"); }
  catch (err) { say(explain(err)); }
});

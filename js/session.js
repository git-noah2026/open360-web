// Kopfzeile der Website: zeigt „Konto“ statt „Anmelden“, wenn jemand angemeldet ist.
import { watchUser } from "./firebase.js";

watchUser((user) => {
  if (!user) return;
  const first = (user.displayName || user.email || "Konto").split(/[\s@]/)[0];
  document.querySelectorAll("[data-auth='login']").forEach((a) => {
    a.textContent = first;
    a.href = "konto.html";
  });
  document.querySelectorAll("[data-auth='open']").forEach((a) => {
    a.href = "konto.html";
  });
});

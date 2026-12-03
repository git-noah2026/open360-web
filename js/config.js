// Öffentliche Konfiguration von Open360.
// Diese Werte sind nicht geheim: Sie stehen in jeder Web-App im Browser.
// Geschützt werden die Daten durch Firebase-Anmeldung und die Zeilenregeln (RLS) in Supabase.

// Konten: Firebase Authentication
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: "",
};

// Nutzerdaten: Supabase (akzeptiert die Firebase-Anmeldung über „Third-Party Auth“)
export const supabaseConfig = {
  url: "",
  publishableKey: "",
};

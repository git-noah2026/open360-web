// Öffentliche Konfiguration von Open360.
// Diese Werte sind nicht geheim: Sie stehen in jeder Web-App im Browser.
// Geschützt werden die Daten durch Firebase-Anmeldung und die Zeilenregeln (RLS) in Supabase.

// Konten: Firebase Authentication
export const firebaseConfig = {
  apiKey: "AIzaSyBIgKq_75U8rxHlmEXQqU27BmEQX6KPlyo",
  authDomain: "open360-andrerer.firebaseapp.com",
  projectId: "open360-andrerer",
  appId: "1:716630219408:web:ae4ee2aa552b8000afd615",
};

// Nutzerdaten: Supabase (akzeptiert die Firebase-Anmeldung über „Third-Party Auth“)
export const supabaseConfig = {
  url: "https://ellotxqcmifycogifqth.supabase.co",
  publishableKey: "sb_publishable_sWGIXy2mZlC20dgadFXr2w_fAbwu-Zd",
};

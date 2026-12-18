/* ============================================================
   BOSS ARISE ESP — Site & Firebase Configuration
   ============================================================
   HOW IT WORKS
   - If the Firebase config below is EMPTY, the site runs in
     DEMO MODE: everything works end-to-end using the browser's
     localStorage (applications, admin dashboard, player edits).
     Demo data stays on the visitor's own device only.
   - Once you paste your real Firebase config (see SETUP.md),
     the site automatically switches to FIREBASE MODE:
     Google sign-in (Firebase Auth) + Cloud Firestore storage,
     shared across all devices.

   The Firebase web config values below are NOT secrets — they
   are safe to ship in frontend code. Real security comes from
   Firestore Security Rules (see firestore.rules). Never put
   Admin SDK credentials or email API keys in this file.
   ============================================================ */

window.BSA_FIREBASE_CONFIG = {
  apiKey: "AIzaSyAGSECLiCe13GSbhZbOsrKEfx1s8xI2ms0",
  authDomain: "boss-arise-esp.firebaseapp.com",
  projectId: "boss-arise-esp",
  storageBucket: "boss-arise-esp.firebasestorage.app",
  messagingSenderId: "765790574225",
  appId: "1:765790574225:web:72a02f1a2c303045729130"
};

/* Recruitment notification inbox.
   New player applications are emailed here by the Cloud
   Function in /functions (Firebase mode). Change this single
   value to use a different inbox. */
window.BSA_RECRUITMENT_EMAIL = "bossariseesports@gmail.com";

/* Admin allowlist (Firebase mode).
   Only these Google accounts can open the admin dashboard and
   see applicant contact details. Keep this list in sync with
   the admin emails in firestore.rules. */
window.BSA_ADMIN_EMAILS = [
  "bossariseesports@gmail.com"
];

/* Demo-mode admin passcode.
   Used ONLY when Firebase is not configured, so the admin
   dashboard can be previewed. It is not real security —
   configure Firebase for production. Change it if you like. */
window.BSA_DEMO_ADMIN_PASSCODE = "bsa-admin";

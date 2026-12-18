# BOSS ARISE ESP — Setup Guide

The website works in two modes:

| Mode | When | Storage | Google sign-in |
|---|---|---|---|
| **Demo mode** | `firebase-config.js` is empty (default) | Browser localStorage (per-device) | Simulated |
| **Firebase mode** | You paste your Firebase config | Cloud Firestore (shared, real) | Real Google sign-in |

Everything — applications, admin dashboard, player editing, recruitment toggle — works in both modes. Follow the steps below to switch on Firebase mode.

---

## 1. Create the Firebase project

1. Go to <https://console.firebase.google.com> and sign in with the team Google account.
2. Click **Add project**, name it e.g. `boss-arise-esp`, and finish the wizard (Google Analytics is optional).

## 2. Register the web app & get the config

1. In the project overview, click the **Web** icon (`</>`) to add a web app. Name it `BSA Website`.
2. Firebase shows a `firebaseConfig` object. Copy those values into **`firebase-config.js`** in this repo:

```js
window.BSA_FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "boss-arise-esp.firebaseapp.com",
  projectId: "boss-arise-esp",
  storageBucket: "boss-arise-esp.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
```

> These values are **not secrets** — they identify your project. Security comes from the Firestore rules in step 4.

## 3. Enable Google sign-in

1. Firebase Console → **Build → Authentication → Get started**.
2. **Sign-in method → Google → Enable**, pick a support email, save.
3. **Settings → Authorized domains**: make sure your site's domain is listed. `bossariseesports-arch.github.io` (and any custom domain) must be added, otherwise Google sign-in popups will be blocked.

## 4. Create Firestore & deploy the security rules

1. **Build → Firestore Database → Create database** → start in **production mode** → choose a region near India (e.g. `asia-south1` Mumbai).
2. Install the Firebase CLI (once): `npm install -g firebase-tools`, then `firebase login`.
3. In this repo folder: `firebase use <your-project-id>` (or `firebase init` and select Firestore + Functions).
4. Deploy the rules shipped in this repo:

```bash
firebase deploy --only firestore:rules
```

The rules (`firestore.rules`) guarantee:

- Applicants can create **one** application tied to their own Google account, and read only their own.
- Only admin emails can list/read all applications, change status, add notes, or manage players/settings.
- Form data is validated server-side (mobile format, numeric UID, valid roles, required fields).
- Contact messages can be created by anyone but read only by admins.

## 5. Set your admin emails

Admins are allowlisted in **two places** — keep them in sync:

1. `firebase-config.js` → `window.BSA_ADMIN_EMAILS`
2. `firestore.rules` → the `isAdmin()` function list

Add every Google account that should manage recruitment, then redeploy the rules.

## 6. Email notifications (Cloud Functions)

A Cloud Function emails the recruitment inbox on every new application
(subject: **NEW PLAYER APPLICATION — BOSS ARISE ESP**).

1. Upgrade the Firebase project to the **Blaze (pay-as-you-go)** plan — Cloud Functions require it. At BSA's scale the free monthly quotas will almost certainly keep the bill at ₹0, but a billing account must exist.
2. Create a Gmail **App Password** for the sending account: Google Account → Security → 2-Step Verification → App passwords. (Never use the normal Gmail password.)
3. Set the environment variables (see `functions/.env.example`):

```bash
cp functions/.env.example functions/.env
# edit functions/.env with real values — never commit this file
```

For production, store the password in Secret Manager instead:

```bash
firebase functions:secrets:set SMTP_PASS
```

4. Install dependencies and deploy:

```bash
cd functions && npm install && cd ..
firebase deploy --only functions
```

5. Test: submit a test application on the JOIN BSA page — the notification email should arrive at `RECRUITMENT_EMAIL` within a minute.

To change the notification inbox later, update `RECRUITMENT_EMAIL` in `functions/.env` (and `window.BSA_RECRUITMENT_EMAIL` in `firebase-config.js` for reference), then redeploy functions.

## 7. Seed the player profiles (optional)

The Players page shows the real default roster (Prince, Cheeta, Falcon) even before Firestore has data. To manage players from the admin dashboard in Firebase mode, sign in as an admin, open **Admin → Team members**, edit any player and save — that writes the roster to Firestore, and from then on the dashboard controls it.

## 8. Deploying the website

### Option A — GitHub Pages (current setup)

The site is fully static, so GitHub Pages works as-is:

1. Push all files (HTML, `assets/`, `firebase-config.js`) to the `bossariseesports-arch.github.io` repository's `main` branch.
2. GitHub Pages serves it at <https://bossariseesports-arch.github.io/>.
3. Remember step 3.3: the `github.io` domain must be in Firebase **Authorized domains**.

Firebase Auth + Firestore run from the browser, so no server is needed on the hosting side. Cloud Functions run on Google's servers regardless of where the static site is hosted.

### Option B — Firebase Hosting

```bash
firebase init hosting   # public dir: . (this folder), single-page app: No
firebase deploy --only hosting
```

Either host works; GitHub Pages is already set up for this repo.

## 9. Day-to-day admin use

- **Review applications:** Admin page → search/filter → View → Accept / Reject / add private notes.
- **Export:** Admin page → Export CSV (exports the currently filtered list).
- **Open/close recruitment:** Admin page → Recruitment status toggle. Closing hides the form instantly for everyone.
- **Manage roster:** Admin page → Team members → Add/Edit/Remove. Changes appear on the Players page immediately.

## 10. Security checklist

- ✅ Google passwords are never seen or stored — Firebase Auth handles sign-in.
- ✅ No Admin SDK credentials or email API keys in frontend code; SMTP secrets live in `functions/.env` / Secret Manager.
- ✅ Admin routes check the email allowlist **and** Firestore rules enforce it server-side.
- ✅ Applicant mobile numbers/Gmails are readable only by admins (rules-enforced).
- ✅ Duplicate applications are blocked per account (client check + `applicationsByUid` marker in rules).
- ✅ All submissions are validated client-side **and** in Firestore rules.
- 🔒 Keep `functions/.env` out of git (add it to `.gitignore`).
- 🔒 Review the admin allowlist whenever team staff changes.

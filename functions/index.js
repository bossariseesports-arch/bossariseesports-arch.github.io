/**
 * BOSS ARISE ESP — Cloud Functions
 *
 * Sends a recruitment notification email whenever a new player
 * application document is created in Firestore.
 *
 * Configuration (set via environment variables / Firebase
 * functions config — NEVER hardcode secrets here):
 *
 *   RECRUITMENT_EMAIL  Inbox that receives notifications
 *                      (default: bossariseesports@gmail.com)
 *   SMTP_HOST          e.g. smtp.gmail.com
 *   SMTP_PORT          e.g. 465 (SSL) or 587 (STARTTLS)
 *   SMTP_USER          SMTP login (usually the sending Gmail)
 *   SMTP_PASS          SMTP password / Gmail App Password
 *   MAIL_FROM          From address, e.g. "BSA Recruitment <you@gmail.com>"
 *
 * Deploy:  firebase deploy --only functions
 * See SETUP.md for the full walkthrough.
 */

const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { defineSecret } = require('firebase-functions/params');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');

admin.initializeApp();

/* The Gmail App Password lives in Google Secret Manager as
   SMTP_PASS — it is never stored in code or env files. */
const smtpPass = defineSecret('SMTP_PASS');

const RECRUITMENT_EMAIL = process.env.RECRUITMENT_EMAIL || 'bossariseesports@gmail.com';

function buildTransport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER } = process.env;
  const SMTP_PASS = smtpPass.value();
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    throw new Error('SMTP config missing (SMTP_HOST, SMTP_USER env vars and SMTP_PASS secret). See SETUP.md.');
  }
  const port = parseInt(SMTP_PORT || '465', 10);
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS }
  });
}

function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

exports.onNewApplication = onDocumentCreated(
  { document: 'applications/{appId}', secrets: [smtpPass] },
  async (event) => {
  const snap = event.data;
  if (!snap) return;
  const app = snap.data();
  const appId = event.params.appId;

  // 1) Duplicate-protection marker (Admin SDK bypasses rules).
  if (app.uid) {
    await admin.firestore().collection('applicationsByUid').doc(app.uid)
      .set({ applicationId: appId, createdAt: admin.firestore.FieldValue.serverTimestamp() });
  }

  // 2) Notification email.
  const roles = [app.mainRole].concat(app.extraRoles || []).filter(Boolean).join(', ');
  const submitted = app.createdAt && app.createdAt.toDate
    ? app.createdAt.toDate().toISOString()
    : new Date().toISOString();

  const lines = [
    ['Applicant Name', app.fullName],
    ['Gmail', app.email],
    ['Mobile Number', app.mobile],
    ['City and State', [app.city, app.state].filter(Boolean).join(', ')],
    ['Free Fire UID', app.ffUid],
    ['IGN', app.ign],
    ['Device', app.device],
    ['Experience', (app.experienceYears != null ? app.experienceYears + ' years' : '')],
    ['Playing Roles', roles],
    ['Previous Team', app.previousTeam || '—'],
    ['YouTube Link', app.youtube || '—'],
    ['Gameplay Video', app.gameplayVideo || '—'],
    ['Why join BSA', app.whyJoin],
    ['Application ID', appId],
    ['Submission Date', submitted]
  ];

  const text = lines.map(([k, v]) => `${k}: ${v == null ? '' : v}`).join('\n');
  const html = '<h2>NEW PLAYER APPLICATION — BOSS ARISE ESP</h2>' +
    '<table cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-family:Arial,sans-serif">' +
    lines.map(([k, v]) => `<tr><td style="border:1px solid #ddd;font-weight:bold;background:#f4f6fb">${esc(k)}</td><td style="border:1px solid #ddd">${esc(v)}</td></tr>`).join('') +
    '</table>' +
    '<p>Review this application in the BSA admin dashboard.</p>';

  const transporter = buildTransport();
  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: RECRUITMENT_EMAIL,
    replyTo: app.email || undefined,
    subject: 'NEW PLAYER APPLICATION — BOSS ARISE ESP',
    text,
    html
  });

  console.log(`Recruitment notification sent for application ${appId}`);
});

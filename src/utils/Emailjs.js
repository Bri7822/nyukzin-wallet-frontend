import emailjs from '@emailjs/browser'

/**
 * EmailJS configuration for Nyukzin Wallet.
 *
 * SETUP STEPS (do this once):
 * ─────────────────────────────────────────────────────────────────────────
 * 1. Go to https://www.emailjs.com and create a free account
 * 2. Add an Email Service (Gmail, Outlook, etc.) → copy the Service ID
 * 3. Create 3 Email Templates (see template guides below)
 * 4. Go to Account → API Keys → copy your Public Key
 * 5. Replace the placeholder values below with your real IDs
 * ─────────────────────────────────────────────────────────────────────────
 *
 * TEMPLATE 1 — Password Reset (template_reset)
 *   Subject: Reset your Nyukzin password
 *   Body:
 *     Hi {{to_name}},
 *     Click the link below to reset your password. It expires in 1 hour.
 *     {{reset_url}}
 *     If you didn't request this, ignore this email.
 *
 * TEMPLATE 2 — Welcome / Email Confirmation (template_welcome)
 *   Subject: Welcome to Nyukzin Wallet!
 *   Body:
 *     Hi {{to_name}},
 *     Your account has been created successfully.
 *     Email: {{user_email}}
 *     You can now log in and start transacting securely.
 *
 * TEMPLATE 3 — Password Changed Notification (template_changed)
 *   Subject: Your Nyukzin password was reset
 *   Body:
 *     Hi {{to_name}},
 *     Your password has been successfully reset.
 *     If this wasn't you, contact support immediately.
 * ─────────────────────────────────────────────────────────────────────────
 *
 * Required template variables:
 *   {{to_name}}   — recipient's name
 *   {{to_email}}  — recipient's email (set as "To Email" in template settings)
 *   {{reset_url}} — full reset URL with token (reset template only)
 *   {{user_email}} — user's email address (welcome template only)
 */

// ── Replace these with your real EmailJS credentials ──────────────────────
const SERVICE_ID          = 'YOUR_SERVICE_ID'       // e.g. 'service_abc123'
const TEMPLATE_RESET      = 'YOUR_RESET_TEMPLATE_ID'   // e.g. 'template_reset'
const TEMPLATE_WELCOME    = 'YOUR_WELCOME_TEMPLATE_ID' // e.g. 'template_welcome'
const TEMPLATE_CHANGED    = 'YOUR_CHANGED_TEMPLATE_ID' // e.g. 'template_changed'
const PUBLIC_KEY          = 'YOUR_PUBLIC_KEY'       // e.g. 'user_abc123xyz'
// ──────────────────────────────────────────────────────────────────────────

// Initialise EmailJS once — called from main.js
export function initEmailJS() {
  emailjs.init(PUBLIC_KEY)
}

/**
 * Send password reset email.
 * Called from ForgotPasswordView after backend returns the reset token.
 *
 * @param {string} toName   - Recipient's full name
 * @param {string} toEmail  - Recipient's email address
 * @param {string} token    - Reset token from backend
 */
export async function sendResetEmail(toName, toEmail, token) {
  const resetUrl = `${window.location.origin}/reset-password?token=${token}`

  return emailjs.send(SERVICE_ID, TEMPLATE_RESET, {
    to_name:   toName,
    to_email:  toEmail,
    reset_url: resetUrl,
  })
}

/**
 * Send welcome / email confirmation after registration.
 *
 * @param {string} toName  - New user's full name
 * @param {string} toEmail - New user's email address
 */
export async function sendWelcomeEmail(toName, toEmail) {
  return emailjs.send(SERVICE_ID, TEMPLATE_WELCOME, {
    to_name:    toName,
    to_email:   toEmail,
    user_email: toEmail,
  })
}

/**
 * Send password changed confirmation after a successful reset.
 * Lets the user know their password was changed in case it wasn't them.
 *
 * @param {string} toName  - User's full name
 * @param {string} toEmail - User's email address
 */
export async function sendPasswordChangedEmail(toName, toEmail) {
  return emailjs.send(SERVICE_ID, TEMPLATE_CHANGED, {
    to_name:  toName,
    to_email: toEmail,
  })
}
const mongoose = require('mongoose');
const logger = require('../../config/logger');

/**
 * The Internship Cell's own inbox, which receives this portal's reject and
 * terminate alerts.
 *
 * Order: Admin → System Settings → Email → "Internship Cell Inbox"
 * (`settings.email.internshipCellInbox`), then TEC_NOTIFY_EMAIL from the env,
 * then the college inbox. Cached for 60 s like the SMTP settings, so a change in
 * Admin reaches this backend within a minute without a restart. The Internship
 * Cell backend has the same helper (backend/src/email/inbox.ts).
 */
const TTL_MS = 60 * 1000;
const EMAIL = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
const FALLBACK = process.env.TEC_NOTIFY_EMAIL || 'internship.communication@paruluniversity.ac.in';
let cached = null;

async function internshipCellInbox() {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.value;
  let fromSettings = '';
  try {
    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      const s = await mongoose.connection.db.collection('settings').findOne({ _key: 'singleton' });
      const v = s && s.email && s.email.internshipCellInbox;
      if (typeof v === 'string' && EMAIL.test(v.trim())) fromSettings = v.trim();
    }
  } catch (err) {
    logger.warn('Could not read the Internship Cell inbox setting — using environment', { error: err.message });
  }
  const value = fromSettings || FALLBACK;
  cached = { value, at: Date.now() };
  return value;
}

module.exports = { internshipCellInbox };

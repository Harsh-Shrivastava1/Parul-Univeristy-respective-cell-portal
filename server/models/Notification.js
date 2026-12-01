const { Schema, model, models } = require('mongoose');

/**
 * notifications collection — single SHARED model across all portals.
 * The Coordinator creates notifications here (e.g. for the assigned student /
 * TEC) using the shared shape. strict:false preserves cross-portal fields.
 */
// id: false — without it Mongoose's built-in `id` virtual (a read-only copy of
// _id) swallowed the `id` we set, so every row was stored WITHOUT an id. The
// shared unique index on notifications.id allows only one such row, so after
// the first one every later insert failed with E11000: department reject and
// terminate answered 500 before their emails went out, and training
// notifications to students silently never arrived (Dec 2026).
const notificationSchema = new Schema({}, { versionKey: false, strict: false, id: false });

module.exports = models.Notification || model('Notification', notificationSchema, 'notifications');

/**
 * In-App Notification Synchronization Service (services/notificationService.js)
 *
 * Automatically generates relevant in-app notifications for an MSME user:
 *  - Profile incomplete alerts
 *  - High-relevance eligible tender matches
 *  - Closing soon alerts for eligible or saved tenders
 * Deduplicates notifications so users are not flooded on repeated page visits.
 */

import Notification from '@/models/Notification';
import Bookmark from '@/models/Bookmark';
import Tender from '@/models/Tender';
import { evaluateTenderMatch, ELIGIBILITY_CATEGORIES } from '@/lib/matching';
import { getDaysRemaining } from '@/lib/constants';

/**
 * Syncs smart notifications for a given MSME user and their profile.
 */
export async function syncUserNotifications(userId, profile) {
  if (!userId) return;

  try {
    // 1. Profile incomplete reminder
    if (!profile || (profile.profileCompleteness || 0) < 75) {
      const existingProfileNote = await Notification.findOne({
        userId,
        type: 'profile_incomplete',
        isRead: false,
      });

      if (!existingProfileNote) {
        await Notification.create({
          userId,
          type: 'profile_incomplete',
          title: 'Complete your MSME Business Profile',
          message:
            'Your profile completeness is currently below 75%. Adding turnover, capabilities, and certifications improves matching accuracy.',
          link: '/profile',
        });
      }
    }

    // 2. Check open tenders for high-relevance matches & approaching deadlines
    const openTenders = await Tender.find({
      status: { $in: ['Open', 'Closing Soon'] },
      submissionDeadline: { $gte: new Date() },
    }).lean();

    const bookmarks = await Bookmark.find({ userId }).lean();
    const bookmarkedIds = new Set(bookmarks.map((b) => String(b.tenderId)));

    for (const tender of openTenders) {
      const match = evaluateTenderMatch(profile, tender);
      const daysLeft = getDaysRemaining(tender.submissionDeadline);
      const tenderIdStr = String(tender._id);

      // High-relevance eligible match notification
      if (
        match.relevanceScore >= 65 &&
        (match.eligibilityCategory === ELIGIBILITY_CATEGORIES.ELIGIBLE ||
          match.eligibilityCategory === ELIGIBILITY_CATEGORIES.ELIGIBLE_WITH_GAPS)
      ) {
        const exists = await Notification.findOne({
          userId,
          tenderId: tender._id,
          type: 'new_match',
        });

        if (!exists) {
          await Notification.create({
            userId,
            tenderId: tender._id,
            type: 'new_match',
            title: `Strong Match (${match.relevanceScore}%): ${tender.title.slice(0, 70)}`,
            message: `Status: ${match.eligibilityCategory}. ${match.explanation}`,
            link: `/tenders/${tenderIdStr}`,
          });
        }
      }

      // Deadline approaching notification for bookmarked or well-matched tenders (<= 7 days)
      if (
        daysLeft !== null &&
        daysLeft >= 0 &&
        daysLeft <= 7 &&
        (bookmarkedIds.has(tenderIdStr) || match.relevanceScore >= 60)
      ) {
        const existsDeadline = await Notification.findOne({
          userId,
          tenderId: tender._id,
          type: 'deadline_approaching',
        });

        if (!existsDeadline) {
          await Notification.create({
            userId,
            tenderId: tender._id,
            type: 'deadline_approaching',
            title: `Deadline in ${daysLeft} day(s): ${tender.referenceNumber}`,
            message: `"${tender.title}" closes in ${daysLeft} day(s). Review requirements and check the official portal.`,
            link: `/tenders/${tenderIdStr}`,
          });
        }
      }
    }
  } catch (err) {
    console.error('Notification sync error:', err.message);
  }
}

/**
 * Notifies MSME users who bookmarked a tender when an admin updates it.
 */
export async function notifyBookmarkedUsersOfUpdate(tender) {
  try {
    const bookmarks = await Bookmark.find({ tenderId: tender._id }).lean();
    if (!bookmarks.length) return;

    const notifications = bookmarks.map((b) => ({
      userId: b.userId,
      tenderId: tender._id,
      type: 'saved_tender_update',
      title: `Saved Tender Updated: ${tender.referenceNumber}`,
      message: `Details or deadline for "${tender.title}" were updated by the administrator. Please re-check eligibility.`,
      link: `/tenders/${String(tender._id)}`,
    }));

    await Notification.insertMany(notifications);
  } catch (err) {
    console.error('Saved tender update notification error:', err.message);
  }
}

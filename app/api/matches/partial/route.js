export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import Tender from '@/models/Tender';
import CompanyProfile from '@/models/CompanyProfile';
import Bookmark from '@/models/Bookmark';
import { requireAuth } from '@/lib/auth';
import { evaluateTenderList, ELIGIBILITY_CATEGORIES } from '@/lib/matching';

export async function GET() {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const [profile, tenders, bookmarks] = await Promise.all([
      CompanyProfile.findOne({ userId: user._id }).lean(),
      Tender.find({ status: { $in: ['Open', 'Closing Soon'] } }).lean(),
      Bookmark.find({ userId: user._id }).lean(),
    ]);

    const bookmarkedIds = new Set(bookmarks.map((b) => String(b.tenderId)));
    const matches = evaluateTenderList(profile, tenders)
      .filter(
        ({ match }) =>
          match.eligibilityCategory === ELIGIBILITY_CATEGORIES.ELIGIBLE_WITH_GAPS ||
          match.eligibilityCategory === ELIGIBILITY_CATEGORIES.NEEDS_VERIFICATION
      )
      .map(({ tender, match }) => ({
        ...tender,
        _id: String(tender._id),
        isBookmarked: bookmarkedIds.has(String(tender._id)),
        match,
      }));

    return Response.json({ matches }, { status: 200 });
  } catch (error) {
    console.error('GET /api/matches/partial error:', error);
    return Response.json({ error: 'Unable to load partial matches.' }, { status: 500 });
  }
}

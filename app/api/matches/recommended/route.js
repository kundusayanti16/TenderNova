export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import Tender from '@/models/Tender';
import CompanyProfile from '@/models/CompanyProfile';
import Bookmark from '@/models/Bookmark';
import { requireAuth } from '@/lib/auth';
import { evaluateTenderList } from '@/lib/matching';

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
    const evaluated = evaluateTenderList(profile, tenders).map(({ tender, match }) => ({
      ...tender,
      _id: String(tender._id),
      isBookmarked: bookmarkedIds.has(String(tender._id)),
      match,
    }));

    return Response.json(
      {
        profileCompleteness: profile?.profileCompleteness || 0,
        matches: evaluated,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/matches/recommended error:', error);
    return Response.json({ error: 'Unable to compute recommended matches.' }, { status: 500 });
  }
}

export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import CompanyProfile from '@/models/CompanyProfile';
import Tender from '@/models/Tender';
import Bookmark from '@/models/Bookmark';
import MatchHistory from '@/models/MatchHistory';
import { requireAdmin } from '@/lib/auth';
import { evaluateTenderMatch } from '@/lib/matching';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();

    const [totalMSMEs, totalTenders, openTenders, totalBookmarks, matchHistoryCount, profiles, tenders] =
      await Promise.all([
        User.countDocuments({ role: 'msme' }),
        Tender.countDocuments(),
        Tender.countDocuments({ status: { $in: ['Open', 'Closing Soon'] } }),
        Bookmark.countDocuments(),
        MatchHistory.countDocuments(),
        CompanyProfile.find().lean(),
        Tender.find().lean(),
      ]);

    // Aggregate popular tender categories
    const categoryCounts = {};
    tenders.forEach((t) => {
      categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
    });
    const popularCategories = Object.entries(categoryCounts)
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    // Aggregate industry distribution
    const industryCounts = {};
    tenders.forEach((t) => {
      industryCounts[t.industry] = (industryCounts[t.industry] || 0) + 1;
    });
    const tendersByIndustry = Object.entries(industryCounts)
      .map(([industry, count]) => ({ industry, count }))
      .sort((a, b) => b.count - a.count);

    // Compute live platform matching summary across all MSME profiles x open tenders
    let totalMatchingPairs = 0;
    let eligiblePairs = 0;
    let partialPairs = 0;

    for (const profile of profiles) {
      for (const tender of tenders) {
        const res = evaluateTenderMatch(profile, tender);
        if (res.relevanceScore >= 50) totalMatchingPairs++;
        if (res.eligibilityCategory === 'ELIGIBLE') eligiblePairs++;
        if (res.eligibilityCategory === 'ELIGIBLE WITH GAPS') partialPairs++;
      }
    }

    return Response.json(
      {
        stats: {
          totalMSMEs,
          totalTenders,
          openTenders,
          totalBookmarks,
          matchHistoryCount,
          totalMatchingResults: totalMatchingPairs,
          eligiblePairs,
          partialPairs,
          avgProfileCompleteness:
            profiles.length > 0
              ? Math.round(
                  profiles.reduce((sum, p) => sum + (p.profileCompleteness || 0), 0) /
                    profiles.length
                )
              : 0,
        },
        popularCategories,
        tendersByIndustry,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/admin/stats error:', error);
    return Response.json({ error: 'Unable to load admin statistics.' }, { status: 500 });
  }
}

export const runtime = 'nodejs';

import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import Tender from '@/models/Tender';
import CompanyProfile from '@/models/CompanyProfile';
import MatchHistory from '@/models/MatchHistory';
import { requireAuth } from '@/lib/auth';
import { evaluateTenderMatch } from '@/lib/matching';

export async function POST(request) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { tenderId } = body;

    if (!tenderId || !mongoose.Types.ObjectId.isValid(tenderId)) {
      return Response.json({ error: 'Valid tenderId is required.' }, { status: 400 });
    }

    await connectDB();
    const [tender, profile] = await Promise.all([
      Tender.findById(tenderId).lean(),
      CompanyProfile.findOne({ userId: user._id }).lean(),
    ]);

    if (!tender) {
      return Response.json({ error: 'Tender not found.' }, { status: 404 });
    }

    const result = evaluateTenderMatch(profile, tender);

    // Record check in MatchHistory for audit & admin analytics
    await MatchHistory.findOneAndUpdate(
      { userId: user._id, tenderId: tender._id },
      {
        relevanceScore: result.relevanceScore,
        eligibilityCategory: result.eligibilityCategory,
        checkedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    return Response.json(
      {
        tender: {
          _id: String(tender._id),
          title: tender.title,
          referenceNumber: tender.referenceNumber,
          issuingDepartment: tender.issuingDepartment,
          estimatedValue: tender.estimatedValue,
          submissionDeadline: tender.submissionDeadline,
          officialUrl: tender.officialUrl,
        },
        profileCompleteness: profile?.profileCompleteness || 0,
        result,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('POST /api/matches/check error:', error);
    return Response.json({ error: 'Unable to run eligibility check.' }, { status: 500 });
  }
}

export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import Tender from '@/models/Tender';
import CompanyProfile from '@/models/CompanyProfile';
import Bookmark from '@/models/Bookmark';
import { getSessionUser, requireAdmin } from '@/lib/auth';
import { validateTenderInput } from '@/lib/validation';
import { evaluateTenderMatch } from '@/lib/matching';

export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);

    const search = (searchParams.get('search') || '').trim();
    const industry = (searchParams.get('industry') || '').trim();
    const state = (searchParams.get('state') || '').trim();
    const status = (searchParams.get('status') || '').trim();
    const minValue = searchParams.get('minValue');
    const maxValue = searchParams.get('maxValue');
    const eligibilityFilter = (searchParams.get('eligibility') || '').trim();
    const deadlineDays = searchParams.get('deadlineDays');
    const sortBy = (searchParams.get('sort') || 'latest').trim();

    const query = {};

    if (industry && industry !== 'All') {
      query.industry = industry;
    }

    if (state && state !== 'All') {
      query.eligibleStates = { $in: [state, 'All India'] };
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (minValue || maxValue) {
      query.estimatedValue = {};
      if (minValue) query.estimatedValue.$gte = Number(minValue);
      if (maxValue) query.estimatedValue.$lte = Number(maxValue);
    }

    if (deadlineDays) {
      const daysNum = Number(deadlineDays);
      if (!Number.isNaN(daysNum) && daysNum > 0) {
        const now = new Date();
        const future = new Date();
        future.setDate(now.getDate() + daysNum);
        query.submissionDeadline = { $gte: now, $lte: future };
      }
    }

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { title: regex },
        { description: regex },
        { issuingDepartment: regex },
        { referenceNumber: regex },
        { requiredProductsServices: regex },
      ];
    }

    const tenders = await Tender.find(query).sort({ publicationDate: -1 }).lean();

    const sessionUser = await getSessionUser();
    let profile = null;
    let bookmarkedIds = new Set();

    if (sessionUser) {
      profile = await CompanyProfile.findOne({ userId: sessionUser._id }).lean();
      const bookmarks = await Bookmark.find({ userId: sessionUser._id }).lean();
      bookmarkedIds = new Set(bookmarks.map((b) => String(b.tenderId)));
    }

    let enriched = tenders.map((tender) => {
      const match = sessionUser && sessionUser.role === 'msme'
        ? evaluateTenderMatch(profile, tender)
        : null;

      return {
        ...tender,
        _id: String(tender._id),
        isBookmarked: bookmarkedIds.has(String(tender._id)),
        match,
      };
    });

    if (eligibilityFilter && eligibilityFilter !== 'All' && sessionUser?.role === 'msme') {
      enriched = enriched.filter(
        (item) => item.match?.eligibilityCategory === eligibilityFilter
      );
    }

    if (sortBy === 'relevance' && sessionUser?.role === 'msme') {
      enriched.sort((a, b) => (b.match?.relevanceScore || 0) - (a.match?.relevanceScore || 0));
    } else if (sortBy === 'closing_soon') {
      enriched.sort(
        (a, b) => new Date(a.submissionDeadline).getTime() - new Date(b.submissionDeadline).getTime()
      );
    } else if (sortBy === 'value_desc') {
      enriched.sort((a, b) => (b.estimatedValue || 0) - (a.estimatedValue || 0));
    } else {
      enriched.sort(
        (a, b) => new Date(b.publicationDate).getTime() - new Date(a.publicationDate).getTime()
      );
    }

    return Response.json({ tenders: enriched, count: enriched.length }, { status: 200 });
  } catch (error) {
    console.error('GET /api/tenders error:', error);
    return Response.json({ error: 'Unable to load tenders.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { isValid, errors, data } = validateTenderInput(body);

    if (!isValid) {
      return Response.json({ error: errors[0], errors }, { status: 400 });
    }

    await connectDB();

    const existing = await Tender.findOne({ referenceNumber: data.referenceNumber });
    if (existing) {
      return Response.json(
        { error: `Tender reference number "${data.referenceNumber}" already exists.` },
        { status: 409 }
      );
    }

    const tender = await Tender.create({
      ...data,
      createdBy: user._id,
      lastUpdated: new Date(),
    });

    return Response.json(
      {
        message: 'Tender created successfully.',
        tender: { ...tender.toObject(), _id: String(tender._id) },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/tenders error:', error);
    return Response.json({ error: 'Unable to create tender.' }, { status: 500 });
  }
}

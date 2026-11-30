export const runtime = 'nodejs';

import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import Bookmark from '@/models/Bookmark';
import Tender from '@/models/Tender';
import CompanyProfile from '@/models/CompanyProfile';
import { requireAuth } from '@/lib/auth';
import { evaluateTenderMatch } from '@/lib/matching';

export async function GET() {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const [bookmarks, profile] = await Promise.all([
      Bookmark.find({ userId: user._id }).populate('tenderId').sort({ createdAt: -1 }).lean(),
      CompanyProfile.findOne({ userId: user._id }).lean(),
    ]);

    const savedTenders = bookmarks
      .filter((b) => b.tenderId) // Guard against orphaned tender refs
      .map((b) => {
        const tender = b.tenderId;
        const match = user.role === 'msme' ? evaluateTenderMatch(profile, tender) : null;
        return {
          bookmarkId: String(b._id),
          savedAt: b.createdAt,
          notes: b.notes || '',
          tender: {
            ...tender,
            _id: String(tender._id),
            isBookmarked: true,
            match,
          },
        };
      });

    return Response.json({ bookmarks: savedTenders }, { status: 200 });
  } catch (error) {
    console.error('GET /api/bookmarks error:', error);
    return Response.json({ error: 'Unable to fetch saved tenders.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { tenderId, notes = '' } = body;

    if (!tenderId || !mongoose.Types.ObjectId.isValid(tenderId)) {
      return Response.json({ error: 'Valid tenderId is required.' }, { status: 400 });
    }

    await connectDB();

    const tender = await Tender.findById(tenderId);
    if (!tender) {
      return Response.json({ error: 'Tender not found.' }, { status: 404 });
    }

    // Prevent duplicate bookmarks explicitly
    const existing = await Bookmark.findOne({ userId: user._id, tenderId });
    if (existing) {
      return Response.json(
        {
          message: 'Tender is already saved.',
          bookmark: { ...existing.toObject(), _id: String(existing._id) },
        },
        { status: 200 }
      );
    }

    const bookmark = await Bookmark.create({
      userId: user._id,
      tenderId,
      notes: String(notes || '').trim().slice(0, 500),
    });

    return Response.json(
      {
        message: 'Tender saved to your bookmarks.',
        bookmark: { ...bookmark.toObject(), _id: String(bookmark._id) },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/bookmarks error:', error);
    return Response.json({ error: 'Unable to save tender.' }, { status: 500 });
  }
}

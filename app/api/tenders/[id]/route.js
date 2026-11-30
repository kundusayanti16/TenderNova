export const runtime = 'nodejs';

import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import Tender from '@/models/Tender';
import CompanyProfile from '@/models/CompanyProfile';
import Bookmark from '@/models/Bookmark';
import { getSessionUser, requireAdmin } from '@/lib/auth';
import { validateTenderInput } from '@/lib/validation';
import { evaluateTenderMatch } from '@/lib/matching';
import { notifyBookmarkedUsersOfUpdate } from '@/services/notificationService';

export async function GET(request, context) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid tender ID.' }, { status: 400 });
    }

    await connectDB();
    const tender = await Tender.findById(id).lean();
    if (!tender) {
      return Response.json({ error: 'Tender not found.' }, { status: 404 });
    }

    const sessionUser = await getSessionUser();
    let match = null;
    let isBookmarked = false;

    if (sessionUser) {
      const bookmark = await Bookmark.findOne({
        userId: sessionUser._id,
        tenderId: tender._id,
      }).lean();
      isBookmarked = Boolean(bookmark);

      if (sessionUser.role === 'msme') {
        const profile = await CompanyProfile.findOne({ userId: sessionUser._id }).lean();
        match = evaluateTenderMatch(profile, tender);
      }
    }

    return Response.json(
      {
        tender: {
          ...tender,
          _id: String(tender._id),
          isBookmarked,
        },
        match,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/tenders/[id] error:', error);
    return Response.json({ error: 'Unable to load tender details.' }, { status: 500 });
  }
}

export async function PUT(request, context) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid tender ID.' }, { status: 400 });
    }

    const body = await request.json();
    const { isValid, errors, data } = validateTenderInput(body);
    if (!isValid) {
      return Response.json({ error: errors[0], errors }, { status: 400 });
    }

    await connectDB();
    const updated = await Tender.findByIdAndUpdate(
      id,
      { ...data, lastUpdated: new Date() },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return Response.json({ error: 'Tender not found.' }, { status: 404 });
    }

    await notifyBookmarkedUsersOfUpdate(updated);

    return Response.json(
      {
        message: 'Tender updated successfully.',
        tender: { ...updated, _id: String(updated._id) },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT /api/tenders/[id] error:', error);
    return Response.json({ error: 'Unable to update tender.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid tender ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Tender.findByIdAndDelete(id);
    if (!deleted) {
      return Response.json({ error: 'Tender not found.' }, { status: 404 });
    }

    await Bookmark.deleteMany({ tenderId: id });

    return Response.json({ message: 'Tender deleted successfully.' }, { status: 200 });
  } catch (error) {
    console.error('DELETE /api/tenders/[id] error:', error);
    return Response.json({ error: 'Unable to delete tender.' }, { status: 500 });
  }
}

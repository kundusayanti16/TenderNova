export const runtime = 'nodejs';

import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import Bookmark from '@/models/Bookmark';
import { requireAuth } from '@/lib/auth';

export async function DELETE(request, context) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid identifier.' }, { status: 400 });
    }

    await connectDB();

    // Support deleting by either bookmark._id OR tenderId (owned by current user)
    const deleted = await Bookmark.findOneAndDelete({
      userId: user._id,
      $or: [{ _id: id }, { tenderId: id }],
    });

    if (!deleted) {
      return Response.json({ error: 'Saved tender not found.' }, { status: 404 });
    }

    return Response.json({ message: 'Removed from saved tenders.' }, { status: 200 });
  } catch (error) {
    console.error('DELETE /api/bookmarks/[id] error:', error);
    return Response.json({ error: 'Unable to remove saved tender.' }, { status: 500 });
  }
}

export const runtime = 'nodejs';

import mongoose from 'mongoose';
import connectDB from '@/lib/mongodb';
import Notification from '@/models/Notification';
import { requireAuth } from '@/lib/auth';

export async function PUT(request, context) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid notification ID.' }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const isRead = body.isRead !== undefined ? Boolean(body.isRead) : true;

    await connectDB();
    const updated = await Notification.findOneAndUpdate(
      { _id: id, userId: user._id },
      { isRead },
      { new: true }
    ).lean();

    if (!updated) {
      return Response.json({ error: 'Notification not found.' }, { status: 404 });
    }

    return Response.json(
      { notification: { ...updated, _id: String(updated._id) } },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT /api/notifications/[id] error:', error);
    return Response.json({ error: 'Unable to update notification.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ error: 'Invalid notification ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Notification.findOneAndDelete({ _id: id, userId: user._id });
    if (!deleted) {
      return Response.json({ error: 'Notification not found.' }, { status: 404 });
    }

    return Response.json({ message: 'Notification deleted.' }, { status: 200 });
  } catch (error) {
    console.error('DELETE /api/notifications/[id] error:', error);
    return Response.json({ error: 'Unable to delete notification.' }, { status: 500 });
  }
}

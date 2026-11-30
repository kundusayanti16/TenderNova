export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import Notification from '@/models/Notification';
import CompanyProfile from '@/models/CompanyProfile';
import { requireAuth } from '@/lib/auth';
import { syncUserNotifications } from '@/services/notificationService';

export async function GET(request) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const shouldSync = searchParams.get('sync') !== 'false';

    if (shouldSync && user.role === 'msme') {
      const profile = await CompanyProfile.findOne({ userId: user._id }).lean();
      await syncUserNotifications(user._id, profile);
    }

    const notifications = await Notification.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return Response.json(
      {
        notifications: notifications.map((n) => ({ ...n, _id: String(n._id) })),
        unreadCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/notifications error:', error);
    return Response.json({ error: 'Unable to fetch notifications.' }, { status: 500 });
  }
}

export async function PUT() {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    await Notification.updateMany({ userId: user._id, isRead: false }, { isRead: true });
    return Response.json({ message: 'All notifications marked as read.' }, { status: 200 });
  } catch (error) {
    console.error('PUT /api/notifications error:', error);
    return Response.json({ error: 'Unable to update notifications.' }, { status: 500 });
  }
}

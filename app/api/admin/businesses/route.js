export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import CompanyProfile from '@/models/CompanyProfile';
import Bookmark from '@/models/Bookmark';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const [users, profiles, bookmarks] = await Promise.all([
      User.find({ role: 'msme' }).sort({ createdAt: -1 }).lean(),
      CompanyProfile.find().lean(),
      Bookmark.find().lean(),
    ]);

    const profileMap = new Map(profiles.map((p) => [String(p.userId), p]));
    const bookmarkCounts = {};
    bookmarks.forEach((b) => {
      const uid = String(b.userId);
      bookmarkCounts[uid] = (bookmarkCounts[uid] || 0) + 1;
    });

    const businesses = users.map((u) => {
      const uid = String(u._id);
      return {
        _id: uid,
        fullName: u.fullName,
        companyName: u.companyName,
        email: u.email,
        createdAt: u.createdAt,
        lastLoginAt: u.lastLoginAt,
        bookmarkCount: bookmarkCounts[uid] || 0,
        profile: profileMap.get(uid) || null,
      };
    });

    return Response.json({ businesses }, { status: 200 });
  } catch (error) {
    console.error('GET /api/admin/businesses error:', error);
    return Response.json({ error: 'Unable to load MSME businesses.' }, { status: 500 });
  }
}

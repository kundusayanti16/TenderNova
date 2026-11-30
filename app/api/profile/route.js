export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import CompanyProfile from '@/models/CompanyProfile';
import User from '@/models/User';
import { requireAuth } from '@/lib/auth';
import { validateProfileInput } from '@/lib/validation';
import { calculateProfileCompleteness } from '@/lib/constants';
import { syncUserNotifications } from '@/services/notificationService';

export async function GET() {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    let profile = await CompanyProfile.findOne({ userId: user._id }).lean();

    if (!profile) {
      const starter = {
        userId: user._id,
        companyName: user.companyName,
      };
      starter.profileCompleteness = calculateProfileCompleteness(starter);
      profile = await CompanyProfile.create(starter);
      profile = profile.toObject();
    }

    return Response.json({ profile }, { status: 200 });
  } catch (error) {
    console.error('GET /api/profile error:', error);
    return Response.json({ error: 'Unable to fetch company profile.' }, { status: 500 });
  }
}

async function upsertProfile(request) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const { isValid, errors, data } = validateProfileInput(body);

    if (!isValid) {
      return Response.json({ error: errors[0], errors }, { status: 400 });
    }

    await connectDB();

    const profileCompleteness = calculateProfileCompleteness(data);

    const profile = await CompanyProfile.findOneAndUpdate(
      { userId: user._id },
      { ...data, userId: user._id, profileCompleteness },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    // Keep user's companyName synced with profile
    await User.findByIdAndUpdate(user._id, { companyName: data.companyName });

    // Trigger notification refresh when profile is updated
    await syncUserNotifications(user._id, profile);

    return Response.json(
      {
        message: 'Company profile saved successfully.',
        profile,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Save profile error:', error);
    return Response.json({ error: 'Unable to save company profile.' }, { status: 500 });
  }
}

export async function POST(request) {
  return upsertProfile(request);
}

export async function PUT(request) {
  return upsertProfile(request);
}

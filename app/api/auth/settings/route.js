export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { requireAuth, hashPassword, verifyPassword } from '@/lib/auth';

export async function PUT(request) {
  const { user, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    await connectDB();

    const dbUser = await User.findById(user._id).select('+passwordHash');
    if (!dbUser) {
      return Response.json({ error: 'User not found.' }, { status: 404 });
    }

    if (body.fullName !== undefined) {
      const fullName = String(body.fullName).trim();
      if (fullName.length < 2) {
        return Response.json({ error: 'Full name must be at least 2 characters.' }, { status: 400 });
      }
      dbUser.fullName = fullName;
    }

    if (body.companyName !== undefined) {
      const companyName = String(body.companyName).trim();
      if (companyName.length < 2) {
        return Response.json({ error: 'Company name must be at least 2 characters.' }, { status: 400 });
      }
      dbUser.companyName = companyName;
    }

    // Optional password change
    if (body.newPassword) {
      const currentPassword = String(body.currentPassword || '');
      const newPassword = String(body.newPassword || '');
      const confirmNewPassword = String(body.confirmNewPassword || '');

      const validCurrent = await verifyPassword(currentPassword, dbUser.passwordHash);
      if (!validCurrent) {
        return Response.json({ error: 'Current password is incorrect.' }, { status: 400 });
      }
      if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
        return Response.json(
          { error: 'New password must be at least 8 characters and include a letter and number.' },
          { status: 400 }
        );
      }
      if (newPassword !== confirmNewPassword) {
        return Response.json({ error: 'New passwords do not match.' }, { status: 400 });
      }
      dbUser.passwordHash = await hashPassword(newPassword);
    }

    await dbUser.save();

    return Response.json({
      message: 'Account settings updated successfully.',
      user: {
        _id: String(dbUser._id),
        fullName: dbUser.fullName,
        companyName: dbUser.companyName,
        email: dbUser.email,
        role: dbUser.role,
      },
    });
  } catch (error) {
    console.error('Settings update error:', error);
    return Response.json({ error: 'Unable to update account settings.' }, { status: 500 });
  }
}

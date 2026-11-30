export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import CompanyProfile from '@/models/CompanyProfile';
import Notification from '@/models/Notification';
import { hashPassword, createSessionToken, setSessionCookie } from '@/lib/auth';
import { validateRegistrationInput } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { calculateProfileCompleteness } from '@/lib/constants';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return Response.json(
        { error: `Too many registration attempts. Please try again in ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { isValid, errors, data } = validateRegistrationInput(body);

    if (!isValid) {
      return Response.json({ error: errors[0], errors }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ email: data.email });
    if (existing) {
      return Response.json(
        { error: 'An account with this email address already exists.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.password);

    // Always force 'msme' role on public registration — never accept client-supplied admin roles
    const user = await User.create({
      fullName: data.fullName,
      companyName: data.companyName,
      email: data.email,
      passwordHash,
      role: 'msme',
      lastLoginAt: new Date(),
    });

    // Initialize an empty starter CompanyProfile linked to the user
    const starterProfile = {
      userId: user._id,
      companyName: data.companyName,
    };
    starterProfile.profileCompleteness = calculateProfileCompleteness(starterProfile);
    await CompanyProfile.create(starterProfile);

    // Create a helpful onboarding notification
    await Notification.create({
      userId: user._id,
      type: 'profile_incomplete',
      title: 'Welcome to TenderNova! Complete your MSME profile',
      message:
        'Add your industry, annual turnover, products/services, state, and certifications to unlock accurate tender matching.',
      link: '/profile',
    });

    const token = createSessionToken(user);
    await setSessionCookie(token);

    return Response.json(
      {
        message: 'Registration successful.',
        user: {
          _id: String(user._id),
          fullName: user.fullName,
          companyName: user.companyName,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return Response.json(
      { error: 'Unable to complete registration. Please try again.' },
      { status: 500 }
    );
  }
}

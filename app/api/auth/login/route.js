export const runtime = 'nodejs';

import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { verifyPassword, createSessionToken, setSessionCookie } from '@/lib/auth';
import { validateLoginInput } from '@/lib/validation';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const body = await request.json();
    const { isValid, errors, data } = validateLoginInput(body);

    const rate = checkRateLimit(`login:${ip}:${data.email}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return Response.json(
        { error: `Too many login attempts. Please retry in ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    if (!isValid) {
      return Response.json({ error: errors[0], errors }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({ email: data.email }).select('+passwordHash');
    if (!user || !user.isActive) {
      return Response.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const isPasswordValid = await verifyPassword(data.password, user.passwordHash);
    if (!isPasswordValid) {
      return Response.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = createSessionToken(user);
    await setSessionCookie(token);

    return Response.json({
      message: 'Login successful.',
      user: {
        _id: String(user._id),
        fullName: user.fullName,
        companyName: user.companyName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return Response.json({ error: 'Authentication failed. Please try again.' }, { status: 500 });
  }
}

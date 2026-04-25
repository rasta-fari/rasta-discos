import { SessionOptions } from 'iron-session';

export interface SessionData {
  uid: string;
  email: string;
  totpVerified: boolean;
}

export const sessionOptions: SessionOptions = {
  password: process.env.NEXTAUTH_SECRET!,
  cookieName: 'rasta-admin-session',
  cookieOptions: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 8, // 8 horas
  },
};

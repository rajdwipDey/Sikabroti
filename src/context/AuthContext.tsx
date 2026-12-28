import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, ApiError, setAuthToken } from '../api/client';

/**
 * Student accounts on the Sikkhabroti backend. Students sign up and sign in with their email ID;
 * the server returns a login token, which is kept on the device so the student stays signed in.
 * Enrollments and purchases live on the server too, so they follow the student to any device.
 */

export type Student = {
  id: string;
  name: string;
  email: string; // lower-case; the sign-in ID, so it can't be changed from the profile
  phone?: string; // optional 10-digit mobile number
  className?: string; // e.g. "Class 12"
  createdAt: number;
  enrolledCourses: string[];
  enrolledBatches: string[];
  purchasedDocs: string[];
};

/** The user object as the API sends it. */
type ApiUser = Omit<Student, 'createdAt' | 'enrolledCourses' | 'enrolledBatches' | 'purchasedDocs'> & {
  role: string;
  createdAt: string;
  enrolledCourses?: string[];
  enrolledBatches?: string[];
  purchasedDocs?: string[];
};

export type AuthError =
  | 'emailInvalid'
  | 'emailTaken'
  | 'passwordShort'
  | 'nameRequired'
  | 'phoneInvalid'
  | 'wrongCredentials'
  | 'network'
  | 'server'
  | 'batchFull'
  | 'paymentRequired';

type AuthResult = { ok: true } | { ok: false; error: AuthError };

export type EnrollKind = 'course' | 'batch' | 'document';

type Ctx = {
  ready: boolean;
  student: Student | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (input: { name: string; email: string; phone?: string; className?: string; password: string }) => Promise<AuthResult>;
  updateProfile: (changes: Partial<Pick<Student, 'name' | 'phone' | 'className'>>) => Promise<AuthResult>;
  /** Enroll in a course/batch or get a document. Paid items need online payment (coming with Razorpay). */
  enroll: (kind: EnrollKind, id: string) => Promise<AuthResult>;
  /** Updates the signed-in student from a user object the server returned (e.g. after a payment). */
  applyUser: (user: unknown) => void;
  /** Re-reads the student from the server (enrollments, purchases). Fails quietly when offline. */
  reloadStudent: () => Promise<void>;
  logout: () => void;
};

const TOKEN_KEY = 'sikabroti-token-v1';

/** Demo account seeded on the server (`npm run seed -- --demo`), offered on the login screen in development. */
export const DEMO_STUDENT = { email: 'student@demo.com', password: 'student123' };

const AuthContext = createContext<Ctx | null>(null);

export const normalizeEmail = (email: string) => email.trim().toLowerCase();
export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

/** Accepts Bengali digits (০-৯), spaces, dashes and a +91 / 0 prefix; returns the bare 10 digits. */
export const normalizePhone = (phone: string) =>
  phone
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6))
    .replace(/\D/g, '')
    .replace(/^(91|0)(?=\d{10}$)/, '');
export const isValidPhone = (phone: string) => /^[6-9]\d{9}$/.test(normalizePhone(phone));
/** Must match the server's rule (User model: minlength 8). */
export const MIN_PASSWORD = 8;

const toStudent = (u: ApiUser): Student => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone || undefined,
  className: u.className || undefined,
  createdAt: new Date(u.createdAt).getTime(),
  enrolledCourses: u.enrolledCourses ?? [],
  enrolledBatches: u.enrolledBatches ?? [],
  purchasedDocs: u.purchasedDocs ?? [],
});

/** Turns a failed API call into one of the messages the screens know how to show. */
function toAuthError(err: unknown): AuthError {
  if (!(err instanceof ApiError)) return 'server';
  if (err.status === 0) return 'network';
  if (err.status === 401) return 'wrongCredentials';
  if (err.status === 402) return 'paymentRequired';
  if (err.status === 409) return /email/i.test(err.message) ? 'emailTaken' : 'batchFull';
  if (err.status === 400 && err.details?.email) return 'emailInvalid';
  if (err.status === 400 && err.details?.password) return 'passwordShort';
  return 'server';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [student, setStudent] = useState<Student | null>(null);
  const [ready, setReady] = useState(false);

  const startSession = useCallback(async (token: string | null, user: ApiUser | null) => {
    setAuthToken(token);
    setStudent(user ? toStudent(user) : null);
    if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
    else await AsyncStorage.removeItem(TOKEN_KEY);
  }, []);

  // On startup, sign back in with the saved token.
  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem(TOKEN_KEY);
        if (!token) return;
        setAuthToken(token);
        try {
          setStudent(toStudent(await api<ApiUser>('/auth/me')));
        } catch (err) {
          // Expired or revoked token: forget it. Offline: show login, but keep the token for next time.
          setAuthToken(null);
          if (err instanceof ApiError && err.status === 401) await AsyncStorage.removeItem(TOKEN_KEY);
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const login = useCallback<Ctx['login']>(
    async (email, password) => {
      if (!isValidEmail(email)) return { ok: false, error: 'emailInvalid' };
      try {
        const { token, user } = await api<{ token: string; user: ApiUser }>('/auth/login', {
          method: 'POST',
          body: { email: normalizeEmail(email), password },
        });
        await startSession(token, user);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: toAuthError(err) };
      }
    },
    [startSession],
  );

  const signup = useCallback<Ctx['signup']>(
    async ({ name, email, phone, className, password }) => {
      if (!name.trim()) return { ok: false, error: 'nameRequired' };
      if (!isValidEmail(email)) return { ok: false, error: 'emailInvalid' };
      if (phone?.trim() && !isValidPhone(phone)) return { ok: false, error: 'phoneInvalid' };
      if (password.length < MIN_PASSWORD) return { ok: false, error: 'passwordShort' };
      try {
        const { token, user } = await api<{ token: string; user: ApiUser }>('/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email: normalizeEmail(email),
            phone: phone?.trim() ? normalizePhone(phone) : undefined,
            className: className?.trim() || undefined,
            password,
          },
        });
        await startSession(token, user);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: toAuthError(err) };
      }
    },
    [startSession],
  );

  const updateProfile = useCallback<Ctx['updateProfile']>(async (changes) => {
    if (changes.name !== undefined && !changes.name.trim()) return { ok: false, error: 'nameRequired' };
    if (changes.phone?.trim() && !isValidPhone(changes.phone)) return { ok: false, error: 'phoneInvalid' };
    try {
      const user = await api<ApiUser>('/auth/me', {
        method: 'PATCH',
        body: {
          ...(changes.name !== undefined && { name: changes.name.trim() }),
          ...(changes.phone !== undefined && { phone: changes.phone.trim() ? normalizePhone(changes.phone) : '' }),
          ...(changes.className !== undefined && { className: changes.className.trim() }),
        },
      });
      setStudent(toStudent(user));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: toAuthError(err) };
    }
  }, []);

  const enroll = useCallback<Ctx['enroll']>(async (kind, id) => {
    try {
      setStudent(toStudent(await api<ApiUser>('/me/enroll', { method: 'POST', body: { kind, id } })));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: toAuthError(err) };
    }
  }, []);

  const applyUser = useCallback((user: unknown) => setStudent(toStudent(user as ApiUser)), []);

  const reloadStudent = useCallback(async () => {
    try {
      setStudent(toStudent(await api<ApiUser>('/auth/me')));
    } catch {
      /* offline or signed out elsewhere: keep what we have */
    }
  }, []);

  const logout = useCallback(() => {
    startSession(null, null).catch(() => {});
  }, [startSession]);

  const value = useMemo(
    () => ({ ready, student, login, signup, updateProfile, enroll, applyUser, reloadStudent, logout }),
    [ready, student, login, signup, updateProfile, enroll, applyUser, reloadStudent, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

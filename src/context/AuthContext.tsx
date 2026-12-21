import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Student accounts, kept on this device. Students sign up and sign in with their email ID.
 *
 * There is no server yet, so accounts live in AsyncStorage and passwords are stored only as
 * salted SHA-256 hashes. When a backend exists, replace `login` / `signup` / `updateProfile`
 * with API calls and keep the same interface, so no screen needs to change.
 */

export type Student = {
  id: string;
  name: string;
  email: string; // lower-case; the sign-in ID, so it can't be changed from the profile
  phone?: string; // optional 10-digit mobile number
  className?: string; // e.g. "Class 12"
  createdAt: number;
};

type StoredStudent = Student & { salt: string; passwordHash: string };

export type AuthError = 'emailInvalid' | 'emailTaken' | 'passwordShort' | 'nameRequired' | 'phoneInvalid' | 'wrongCredentials';

type AuthResult = { ok: true } | { ok: false; error: AuthError };

type Ctx = {
  ready: boolean;
  student: Student | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (input: { name: string; email: string; phone?: string; className?: string; password: string }) => Promise<AuthResult>;
  updateProfile: (changes: Partial<Pick<Student, 'name' | 'phone' | 'className'>>) => Promise<AuthResult>;
  logout: () => void;
};

// v2: accounts are keyed by email (v1 used the mobile number and is not carried over).
const USERS_KEY = 'sikabroti-students-v2';
const SESSION_KEY = 'sikabroti-session-v2';

/** Ready-made account so the app can be tried straight away. */
export const DEMO_STUDENT = { email: 'student@demo.com', password: 'student123' };
const DEMO_ID = 'demo-student';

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
export const MIN_PASSWORD = 6;

const hash = (salt: string, password: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
const newId = () => Crypto.randomUUID();

async function demoAccount(): Promise<StoredStudent> {
  const salt = 'demo-salt';
  return {
    id: DEMO_ID,
    name: 'Rahul Das',
    email: DEMO_STUDENT.email,
    phone: '9876543210',
    className: 'Class 12',
    createdAt: Date.now(),
    salt,
    passwordHash: await hash(salt, DEMO_STUDENT.password),
  };
}

const publicPart = ({ salt: _s, passwordHash: _p, ...student }: StoredStudent): Student => student;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<StoredStudent[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [rawUsers, savedSession] = await Promise.all([AsyncStorage.getItem(USERS_KEY), AsyncStorage.getItem(SESSION_KEY)]);
        let list: StoredStudent[] = rawUsers ? JSON.parse(rawUsers) : [];
        if (!list.some((u) => u.id === DEMO_ID)) {
          list = [await demoAccount(), ...list];
          await AsyncStorage.setItem(USERS_KEY, JSON.stringify(list));
        }
        setUsers(list);
        if (savedSession && list.some((u) => u.id === savedSession)) setSessionId(savedSession);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const saveUsers = useCallback(async (list: StoredStudent[]) => {
    setUsers(list);
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(list));
  }, []);

  const startSession = useCallback(async (id: string | null) => {
    setSessionId(id);
    if (id) await AsyncStorage.setItem(SESSION_KEY, id);
    else await AsyncStorage.removeItem(SESSION_KEY);
  }, []);

  const login = useCallback<Ctx['login']>(
    async (email, password) => {
      if (!isValidEmail(email)) return { ok: false, error: 'emailInvalid' };
      const user = users.find((u) => u.email === normalizeEmail(email));
      if (!user || (await hash(user.salt, password)) !== user.passwordHash) return { ok: false, error: 'wrongCredentials' };
      await startSession(user.id);
      return { ok: true };
    },
    [users, startSession],
  );

  const signup = useCallback<Ctx['signup']>(
    async ({ name, email, phone, className, password }) => {
      if (!name.trim()) return { ok: false, error: 'nameRequired' };
      if (!isValidEmail(email)) return { ok: false, error: 'emailInvalid' };
      if (phone?.trim() && !isValidPhone(phone)) return { ok: false, error: 'phoneInvalid' };
      if (password.length < MIN_PASSWORD) return { ok: false, error: 'passwordShort' };
      const cleanEmail = normalizeEmail(email);
      if (users.some((u) => u.email === cleanEmail)) return { ok: false, error: 'emailTaken' };

      const salt = newId();
      const user: StoredStudent = {
        id: newId(),
        name: name.trim(),
        email: cleanEmail,
        phone: phone?.trim() ? normalizePhone(phone) : undefined,
        className: className?.trim() || undefined,
        createdAt: Date.now(),
        salt,
        passwordHash: await hash(salt, password),
      };
      await saveUsers([...users, user]);
      await startSession(user.id);
      return { ok: true };
    },
    [users, saveUsers, startSession],
  );

  const updateProfile = useCallback<Ctx['updateProfile']>(
    async (changes) => {
      if (changes.name !== undefined && !changes.name.trim()) return { ok: false, error: 'nameRequired' };
      if (changes.phone?.trim() && !isValidPhone(changes.phone)) return { ok: false, error: 'phoneInvalid' };
      await saveUsers(
        users.map((u) =>
          u.id === sessionId
            ? {
                ...u,
                ...(changes.name !== undefined && { name: changes.name.trim() }),
                ...(changes.phone !== undefined && { phone: changes.phone.trim() ? normalizePhone(changes.phone) : undefined }),
                ...(changes.className !== undefined && { className: changes.className.trim() || undefined }),
              }
            : u,
        ),
      );
      return { ok: true };
    },
    [users, sessionId, saveUsers],
  );

  const logout = useCallback(() => {
    startSession(null).catch(() => {});
  }, [startSession]);

  const current = users.find((u) => u.id === sessionId);
  const student = useMemo(() => (current ? publicPart(current) : null), [current]);

  const value = useMemo(() => ({ ready, student, login, signup, updateProfile, logout }), [ready, student, login, signup, updateProfile, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export const isDemoStudent = (id: string) => id === DEMO_ID;

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { bnContent } from './content';
import { bn, en, StringKey } from './strings';

export type Lang = 'bn' | 'en';
/** English is the default; the student's choice (বাংলা or English) is remembered on the device. */
const DEFAULT_LANG: Lang = 'en';
const STORAGE_KEY = 'sikabroti-lang';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBnDigits = (s: string) => s.replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  bn: ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'],
};
const WEEKDAYS_SHORT = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  bn: ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'],
};
const WEEKDAYS_LONG = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
};

/** Bengali names the time of day instead of AM/PM (সকাল, দুপুর, বিকেল, সন্ধ্যা, রাত). */
const bnDayPart = (h: number) => (h < 4 ? 'রাত' : h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 18 ? 'বিকেল' : h < 20 ? 'সন্ধ্যা' : 'রাত');

export type DateStyle = 'dayMonth' | 'dayMonthYear' | 'weekdayDayMonth' | 'weekdayTime' | 'dateTime' | 'full';

type I18n = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Interface text by key, with `{placeholders}` filled in. */
  t: (key: StringKey, params?: Record<string, string | number>) => string;
  /** Demo content (course titles, teacher names...) in the current language. */
  tc: (text: string | undefined) => string;
  num: (n: number | string) => string;
  price: (n: number) => string;
  duration: (minutes: number) => string;
  time: (iso: string) => string;
  date: (iso: string, style: DateStyle) => string;
  countdown: (targetIso: string, now: number) => string;
};

const I18nContext = createContext<I18n | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => (saved === 'bn' || saved === 'en') && setLangState(saved))
      .catch(() => {});
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const value = useMemo<I18n>(() => {
    const num = (n: number | string) => (lang === 'bn' ? toBnDigits(String(n)) : String(n));
    const t = (key: StringKey, params?: Record<string, string | number>) => {
      let s = (lang === 'bn' ? bn : en)[key];
      if (params) {
        for (const [k, v] of Object.entries(params)) s = s.split(`{${k}}`).join(typeof v === 'number' ? num(v) : v);
      }
      return s;
    };
    const tc = (text: string | undefined) => (text && lang === 'bn' ? (bnContent[text] ?? text) : (text ?? ''));
    const price = (n: number) => (n === 0 ? t('free') : `₹${num(n.toLocaleString('en-IN'))}`);
    const duration = (min: number) => {
      const h = Math.floor(min / 60);
      const m = min % 60;
      if (h && m) return t('durationHM', { h, m });
      return h ? t('durationH', { h }) : t('durationM', { m });
    };
    const time = (iso: string) => {
      const d = new Date(iso);
      const h = d.getHours();
      const mm = String(d.getMinutes()).padStart(2, '0');
      const h12 = h % 12 || 12;
      return lang === 'bn' ? `${bnDayPart(h)} ${num(`${h12}:${mm}`)}` : `${h12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
    };
    const date = (iso: string, style: DateStyle) => {
      const d = new Date(iso);
      const day = num(d.getDate());
      const month = MONTHS[lang][d.getMonth()];
      const year = num(d.getFullYear());
      switch (style) {
        case 'dayMonth':
          return `${day} ${month}`;
        case 'dayMonthYear':
          return `${day} ${month} ${year}`;
        case 'weekdayDayMonth':
          return `${WEEKDAYS_LONG[lang][d.getDay()]}, ${day} ${month}`;
        case 'weekdayTime':
          return `${WEEKDAYS_SHORT[lang][d.getDay()]}, ${time(iso)}`;
        case 'dateTime':
          return `${day} ${month} ${year}, ${time(iso)}`;
        case 'full':
          return `${WEEKDAYS_LONG[lang][d.getDay()]}, ${day} ${month} ${year}`;
      }
    };
    const countdown = (targetIso: string, now: number) => {
      const diff = new Date(targetIso).getTime() - now;
      if (diff <= 0) return t('now');
      const m = Math.floor(diff / 60_000);
      const d = Math.floor(m / 1440);
      const h = Math.floor((m % 1440) / 60);
      if (d > 0) return t('inDaysHours', { d, h });
      if (h > 0) return t('inHoursMinutes', { h, m: m % 60 });
      return t('inMinutes', { m });
    };
    return { lang, setLang, t, tc, num, price, duration, time, date, countdown };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside LanguageProvider');
  return ctx;
}

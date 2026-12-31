'use client';

import { RefObject, useCallback, useEffect, useState } from 'react';
import { Locale } from './types';

export function isMotionOff(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.dataset.motion === 'off';
}

/** Smoothly counts from 0 to `target` (ease-out cubic). Honors the motion toggle. */
export function useCountUp(target: number, duration = 1300, decimals = 0): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (isMotionOff()) {
      setValue(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(p >= 1 ? target : target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value);
}

/**
 * Adds a scroll-reveal entrance animation to every `.glass-panel` under `ref`
 * that starts below the fold. Export-safe: `.exporting` forces final visual state.
 */
export function useScrollReveal(ref: RefObject<HTMLElement | null>, deps: unknown[]) {
  useEffect(() => {
    const root = ref.current;
    if (!root || isMotionOff() || typeof IntersectionObserver === 'undefined') return;

    let io: IntersectionObserver | null = null;
    const timer = window.setTimeout(() => {
      const vh = window.innerHeight;
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const el = entry.target as HTMLElement;
            el.classList.remove('reveal-pending');
            el.classList.add('reveal-in');
            io?.unobserve(el);
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.04 }
      );
      root
        .querySelectorAll<HTMLElement>('.glass-panel:not(.reveal-in):not(.reveal-pending)')
        .forEach((el) => {
          if (el.getBoundingClientRect().top > vh * 0.92) {
            el.classList.add('reveal-pending');
            io?.observe(el);
          }
        });
    }, 70);

    return () => {
      window.clearTimeout(timer);
      io?.disconnect();
      root.querySelectorAll('.reveal-pending').forEach((el) => {
        el.classList.remove('reveal-pending');
        el.classList.add('reveal-in');
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Local-only text-to-speech (only offline/local voices are used so no text leaves the device). */
export function useLocalSpeech(locale: Locale) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const load = () => {
      const langPrefix = locale === 'zh-TW' ? 'zh' : 'en';
      const local = synth
        .getVoices()
        .filter((v) => v.localService && v.lang.toLowerCase().startsWith(langPrefix));
      setVoice(local.find((v) => /TW|HK|Hant/i.test(v.lang)) || local[0] || null);
    };
    load();
    synth.addEventListener('voiceschanged', load);
    return () => {
      synth.removeEventListener('voiceschanged', load);
      synth.cancel();
    };
  }, [locale]);

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!voice || typeof window === 'undefined') return;
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.95;
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      setSpeaking(true);
      synth.speak(u);
    },
    [voice]
  );

  return { supported: voice !== null, speaking, speak, stop };
}

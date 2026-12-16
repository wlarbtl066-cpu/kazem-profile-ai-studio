import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Radio, Send } from 'lucide-react';

const TELEGRAM_USERNAME = '@hhhIIl00';
const TELEGRAM_URL = 'https://t.me/hhhIIl00';
const CHANNEL_URL = 'https://t.me/contsa1';
const BIO_TEXT = 'كن قائداً فالتاريخ لايذكر الجنود';

export function ProfileCard() {
  const cardRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyUsername = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(TELEGRAM_USERNAME);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const input = document.createElement('input');
      input.value = TELEGRAM_USERNAME;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    }
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 5,
      ry: nx * 5,
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
  }, []);

  return (
    <article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: `perspective(1200px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
      }}
      className="animate-card-reveal relative w-full max-w-[440px] rounded-[28px] border border-white/[0.09] bg-[#0D121F]/62 px-6 py-9 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl transition-transform duration-300 ease-out sm:px-10 sm:py-11"
    >
      {/* Subtle top ambient sheen inside card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/35 to-transparent"
      />

      {/* Profile Header: Circular Avatar Placeholder + Name + Username */}
      <div className="flex flex-col items-center text-center">
        {/* Circular Avatar Placeholder Area */}
        <div className="animate-ambient-float relative mb-6 flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          {/* Outer slow orbital geometric ring */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="animate-ring-slow pointer-events-none absolute inset-0 h-full w-full"
          >
            <circle
              cx="60"
              cy="60"
              r="57"
              fill="none"
              stroke="url(#avatarOrbitGrad)"
              strokeWidth="1"
              strokeDasharray="10 8 34 10"
            />
            <defs>
              <linearGradient
                id="avatarOrbitGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="rgba(125, 185, 255, 0.55)" />
                <stop offset="50%" stopColor="rgba(255, 255, 255, 0.08)" />
                <stop offset="100%" stopColor="rgba(125, 185, 255, 0.35)" />
              </linearGradient>
            </defs>
          </svg>

          {/* Inner circular avatar medallion */}
          <div
            role="img"
            aria-label="kazem avatar"
            className="relative flex h-[82px] w-[82px] items-center justify-center overflow-hidden rounded-full border border-white/[0.14] bg-gradient-to-b from-[#172136] via-[#0F1627] to-[#0A0E18] shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),0_12px_30px_-8px_rgba(0,0,0,0.8)] sm:h-[94px] sm:w-[94px]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_22%,rgba(125,185,255,0.18),transparent_60%)]"
            />
            <span className="relative select-none text-3xl font-semibold tracking-tight text-slate-100/90 sm:text-4xl">
              K
            </span>
          </div>
        </div>

        {/* Display Name */}
        <h1 className="text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
          kazem
        </h1>

        {/* Clickable Telegram Username + Copy Control */}
        <div className="mt-2.5 flex items-center justify-center gap-2">
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium tracking-wide text-sky-300/90 underline-offset-4 transition-colors duration-150 hover:text-sky-200 hover:underline focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60 sm:text-[15px]"
          >
            {TELEGRAM_USERNAME}
          </a>
          <button
            type="button"
            onClick={handleCopyUsername}
            aria-label={copied ? 'Username copied' : 'Copy Telegram username'}
            title={copied ? 'Copied' : 'Copy username'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors duration-150 hover:bg-white/[0.06] hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/60"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Copied @hhhIIl00 to clipboard' : ''}
          </span>
        </div>
      </div>

      {/* Hairline Divider */}
      <div
        aria-hidden="true"
        className="my-7 h-px w-full bg-gradient-to-r from-transparent via-white/[0.1] to-transparent"
      />

      {/* Bio Quote Section */}
      <div className="px-1 text-center">
        <blockquote
          dir="rtl"
          lang="ar"
          className="font-[family-name:var(--font-arabic)] text-xl leading-[1.85] text-slate-100/95 sm:text-[23px]"
          style={{ textWrap: 'balance' }}
        >
          {BIO_TEXT}
        </blockquote>
      </div>

      {/* Hairline Divider */}
      <div
        aria-hidden="true"
        className="my-7 h-px w-full bg-gradient-to-r from-transparent via-white/[0.1] to-transparent"
      />

      {/* Telegram & Channel Action Links */}
      <div className="flex flex-col gap-3">
        <a
          href={TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-[52px] items-center justify-between gap-4 rounded-2xl border border-sky-400/25 bg-sky-500/[0.13] px-5 py-3.5 text-slate-50 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-sky-300/45 hover:bg-sky-500/[0.2] hover:shadow-[0_12px_28px_-10px_rgba(56,132,232,0.38)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
        >
          <span className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-300/25 bg-sky-400/15 text-sky-200 transition-colors duration-200 group-hover:bg-sky-400/25">
              <Send className="h-4 w-4 -translate-x-px translate-y-px" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col text-left">
              <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-slate-50">
                Telegram Profile
              </span>
              <span className="truncate text-xs text-sky-200/80">
                {TELEGRAM_USERNAME}
              </span>
            </span>
          </span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-sky-200/75 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sky-100"
            aria-hidden="true"
          />
        </a>

        <a
          href={CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-[52px] items-center justify-between gap-4 rounded-2xl border border-white/[0.09] bg-white/[0.04] px-5 py-3.5 text-slate-100 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-white/[0.2] hover:bg-white/[0.08] hover:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.7)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70"
        >
          <span className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.05] text-slate-200 transition-colors duration-200 group-hover:border-white/[0.18] group-hover:bg-white/[0.1]">
              <Radio className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col text-left">
              <span className="whitespace-nowrap text-sm font-semibold tracking-tight text-slate-100">
                Telegram Channel
              </span>
              <span className="truncate text-xs text-slate-400 group-hover:text-slate-300">
                t.me/contsa1
              </span>
            </span>
          </span>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-100"
            aria-hidden="true"
          />
        </a>
      </div>
    </article>
  );
}

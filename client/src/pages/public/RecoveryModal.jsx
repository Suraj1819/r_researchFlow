import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X, Eye, EyeOff, Mail, MailCheck, KeyRound, RefreshCw, LockKeyhole, Check, ShieldCheck, LogIn } from 'lucide-react';
import { FeedbackOrb, feedbackStyles, authModalLink } from './AuthFeedback';
import { useStandaloneMode } from '../../lib/standaloneMode';
import AuthToolbar from '../../components/pwa/AuthToolbar';

const LandingPage = lazy(() => import('./LandingPage'));

/* Use the shared PNG set, retaining the original icon as an asset-failure fallback. */
const recoveryIcons = new Map([
  [ArrowLeft, 'rf-arrow-right.png'],
  [ArrowRight, 'rf-arrow-right.png'],
  [X, 'rf-close.png'],
  [Eye, 'rf-eye.png'],
  [EyeOff, 'rf-eye-off.png'],
  [Mail, 'rf-mail.png'],
  [MailCheck, 'rf-mail-check.png'],
  [KeyRound, 'rf-key.png'],
  [RefreshCw, 'rf-reset.png'],
  [LockKeyhole, 'rf-lock.png'],
  [Check, 'rf-check.png'],
  [ShieldCheck, 'rf-shield-check.png'],
  [LogIn, 'rf-login.png'],
]);

export function RecoveryGlyph({ icon: Icon, size = 16, className = '', style, ...props }) {
  const file = recoveryIcons.get(Icon);
  const [failedFile, setFailedFile] = useState(null);
  if (!Icon) return null;
  if (!file || failedFile === file) {
    return <Icon size={size} className={className} style={style} aria-hidden="true" {...props}/>;
  }
  const src = '/researchFlowIcons/' + file;
  return (
    <span aria-hidden="true" className={`rf-recovery-glyph ${className}`}
      style={{ width: size, height: size, '--rf-recovery-icon-url': `url("${src}")`,
        '--rf-recovery-icon-angle': Icon === ArrowLeft ? '180deg' : '0deg', ...style }} {...props}>
      <img src={src} alt="" width={size} height={size} draggable={false} decoding="async"
        onError={() => setFailedFile(file)} />
      <span className="rf-recovery-glyph-mask" />
    </span>
  );
}

const css = `
.rf-recovery-glyph{display:inline-grid;grid-template:100% / 100%;flex-shrink:0;vertical-align:middle;pointer-events:none}
.rf-recovery-glyph>img,.rf-recovery-glyph-mask{grid-area:1/1;width:100%;height:100%;pointer-events:none}
.rf-recovery-glyph>img{opacity:0;object-fit:contain}
.rf-recovery-glyph-mask{background:currentColor;transform:rotate(var(--rf-recovery-icon-angle,0deg)) scale(1.16);-webkit-mask:var(--rf-recovery-icon-url) center / contain no-repeat;mask:var(--rf-recovery-icon-url) center / contain no-repeat}

.rf-recovery-backdrop{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:clamp(9px,2vw,22px);background:rgba(18,20,29,.48);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);font-family:Inter,"Segoe UI",system-ui,sans-serif;overflow:hidden;isolation:isolate}
.rf-recovery-backdrop.rf-recovery-standalone{background:#fafafa;backdrop-filter:none;-webkit-backdrop-filter:none;padding-top:max(clamp(9px,2vw,22px),env(safe-area-inset-top));padding-bottom:max(clamp(9px,2vw,22px),env(safe-area-inset-bottom))}
.dark .rf-recovery-backdrop.rf-recovery-standalone{background:#09090b}
.rf-recovery-standalone .rf-recovery-dialog{box-shadow:none;max-height:100%}
.rf-recovery-standalone .rf-recovery-heading{padding-right:0}
.rf-recovery-standalone .rf-recovery-dialog:focus{outline:none}
.rf-recovery-backdrop *{box-sizing:border-box}
.rf-recovery-dialog{position:relative;width:100%;max-width:520px;min-width:0;height:var(--rf-recovery-height,auto);max-height:calc(100vh - 2 * clamp(9px,2vw,22px));max-height:calc(100dvh - 2 * clamp(9px,2vw,22px));display:flex;flex-direction:column;background:#fff;color:#18181b;border:1px solid #e8e8ed;border-radius:28px;box-shadow:0 24px 70px -20px #171b3966;animation:rfRecoveryEnter .32s cubic-bezier(.22,1,.36,1);transition:height .34s cubic-bezier(.22,1,.36,1)}
.dark .rf-recovery-dialog{background:#18181b;color:#fafafa;border-color:#3f3f46;box-shadow:0 25px 70px #0008}
.rf-recovery-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;border-radius:inherit;scrollbar-width:thin}
.rf-recovery-card{padding:27px 30px 24px;min-width:0}
.rf-recovery-close{position:absolute;z-index:5;top:15px;right:15px;display:grid;place-items:center;width:36px;height:36px;border-radius:999px;border:1px solid #e7e7ec;background:#fff;color:#565662}
.rf-recovery-close:hover{background:#f4f4f5;color:#18181b}
.dark .rf-recovery-close{background:#27272a;color:#d4d4d8;border-color:#3f3f46}
.rf-recovery-heading{display:flex;align-items:center;gap:12px;padding-right:35px;margin-bottom:24px}
.rf-recovery-heading h1{font-size:clamp(1.55rem,4vw,2rem);line-height:1.15;letter-spacing:-.045em;font-weight:650;margin:0;overflow-wrap:anywhere}
.rf-recovery-heading p{font-size:14px;line-height:1.45;margin:5px 0 0;overflow-wrap:anywhere}
.rf-recovery-icon{display:grid;place-items:center;flex-shrink:0;width:46px;height:46px;border-radius:50%}
.rf-recovery-content{animation:rfRecoveryContent .25s ease-out}
.rf-recovery-background{pointer-events:none;user-select:none;min-width:0}
.rf-recovery-field{--rf-field-active:#3159d4;--rf-field-neutral:#a1a1aa}
.rf-recovery-field[data-tone="violet"]{--rf-field-active:#3159d4}
.dark .rf-recovery-field{--rf-field-active:#93b4ff;--rf-field-neutral:#71717a}
.dark .rf-recovery-field[data-tone="violet"]{--rf-field-active:#93b4ff}
.rf-recovery-field-icon{color:var(--rf-field-neutral);transition:color .18s ease}
.rf-recovery-field input:not(:placeholder-shown) ~ .rf-recovery-field-icon{color:var(--rf-field-active)}
@media(prefers-reduced-motion:reduce){.rf-recovery-field-icon{transition:none}}

@keyframes rfRecoveryEnter{from{opacity:0;transform:translateY(9px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes rfRecoveryContent{from{opacity:.35;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:540px){.rf-recovery-dialog{border-radius:24px}.rf-recovery-card{padding:22px 18px 18px}.rf-recovery-heading{gap:10px;margin-bottom:19px;padding-right:30px}.rf-recovery-heading h1{font-size:clamp(1.4rem,5.5vw,1.8rem)}.rf-recovery-heading p{font-size:13px}.rf-recovery-icon{width:40px;height:40px;border-radius:50%}.rf-recovery-close{top:11px;right:11px;width:34px;height:34px}}
@media(max-height:600px){.rf-recovery-card{padding-block:19px 16px}.rf-recovery-heading{margin-bottom:15px}}
@media(prefers-reduced-motion:reduce){.rf-recovery-dialog,.rf-recovery-content{animation:none!important;transition:none!important}}
`;

const focusable = 'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
const useSafeLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const recoveryAction = 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#3159d4] bg-[#3159d4] px-5 text-sm font-semibold text-white transition-colors enabled:hover:bg-[#2749b9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#4567d8] dark:bg-[#4567d8] dark:enabled:hover:bg-[#3858c4]';
export const recoveryLink = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white';

export function loginDestination(tab, role) {
  return ['faculty-login','staff-login','admin-login'].includes(tab) || ['faculty','coordinator','admin','staff','reviewer'].includes(role)
    ? '/auth?tab=faculty-login' : '/auth?tab=student-login';
}

export function RecoveryField({ id, label, error, icon: Icon, registration, defaultValue, type = 'text', placeholder, autoComplete, showToggle, visible, onToggle, disabled }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">{label}</label>
      <div className="rf-recovery-field relative mt-1.5" data-tone={showToggle ? 'violet' : 'sky'}>
        <input id={id} {...registration} defaultValue={defaultValue} type={showToggle ? (visible ? 'text' : 'password') : type} placeholder={placeholder || ' '} autoComplete={autoComplete} disabled={disabled} aria-invalid={Boolean(error)} aria-describedby={error ? id + '-error' : undefined}
          className={`min-h-12 w-full min-w-0 rounded-full border bg-zinc-50/85 py-2.5 pl-10 ${showToggle ? 'pr-12' : 'pr-4'} text-base text-zinc-950 outline-none transition-colors placeholder:text-zinc-500 focus:bg-white focus:ring-4 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-800 dark:text-white dark:focus:bg-zinc-800 sm:text-sm ${error ? 'border-rose-400 focus:ring-rose-500/15 dark:border-rose-500/60' : 'border-zinc-200 focus:border-[#3159d4] focus:ring-[#3159d4]/10 dark:border-zinc-700 dark:focus:border-blue-400'}`}/>
        <RecoveryGlyph icon={Icon} size={17} className="rf-recovery-field-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"/>
        {showToggle && <button type="button" disabled={disabled} onClick={onToggle} aria-label={visible ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-zinc-500 hover:bg-zinc-200/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-zinc-400 dark:hover:bg-zinc-700">{visible ? <RecoveryGlyph icon={EyeOff} size={16}/> : <RecoveryGlyph icon={Eye} size={16}/>}</button>}
      </div>
      {error && <p id={id + '-error'} role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}

export function RecoverySubmit({ busy, children, waiting, disabled = false, icon: Icon }) {
  return <button className={recoveryAction + ' rf-submit-morph'} type="submit" disabled={busy || disabled} aria-label={busy ? waiting : undefined}><span className="rf-submit-label">{children}{Icon && <RecoveryGlyph icon={Icon} size={17}/>}</span></button>;
}

export function RecoveryBack({ to, busy }) {
  const navigate = useNavigate();
  return <div className="mt-4 flex justify-center border-t border-zinc-100 pt-2 dark:border-zinc-800">{busy ? <span className={recoveryLink + ' opacity-50'}><RecoveryGlyph icon={ArrowLeft} size={16}/> Back to sign in</span> : <Link to={to} onClick={event => authModalLink(event, navigate, to, {}, 'auth')} className={recoveryLink}><RecoveryGlyph icon={ArrowLeft} size={16}/> Back to sign in</Link>}</div>;
}

export default function RecoveryModal({ title, subtitle, icon: Icon, tone = 'sky', busy = false, phase = 'idle', onClose, children }) {
  const standalone = useStandaloneMode();
  const dialogRef = useRef(null);
  const backgroundRef = useRef(null);
  const contentRef = useRef(null);
  const closeRef = useRef(null);
  const panelRef = useRef(null);
  const latest = useRef({ busy, onClose });
  latest.current = { busy, onClose };
  useSafeLayoutEffect(() => {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    if (!dialog || !panel) return;
    if (phase === 'press') {
      dialog.style.animationName = 'none';
      const backdrop = dialog.closest('.rf-recovery-backdrop')?.getBoundingClientRect();
      const submit = dialog.querySelector('button[type="submit"]');
      const target = submit?.getBoundingClientRect();
      dialog.style.setProperty('--rf-frozen-width', dialog.offsetWidth + 'px');
      dialog.style.setProperty('--rf-frozen-height', dialog.offsetHeight + 'px');
      if (target) {
        dialog.style.setProperty('--rf-button-x', (target.left + target.width/2 - (backdrop?.left || 0)) + 'px');
        dialog.style.setProperty('--rf-button-y', (target.top + target.height/2 - (backdrop?.top || 0)) + 'px');
      }
      dialog.focus({preventScroll:true});
    }
    panel.inert = busy;
    if (phase === 'idle') {
      dialog.style.removeProperty('--rf-frozen-height');
      dialog.style.removeProperty('--rf-frozen-width');
    }
  }, [phase, busy]);

  useSafeLayoutEffect(() => {
    const dialog = dialogRef.current, content = contentRef.current;
    if (!dialog || !content) return;
    const measure = () => {
      if (latest.current.busy) return;
      const next = Math.ceil(content.offsetHeight + 2) + 'px';
      if (dialog.style.getPropertyValue('--rf-recovery-height') !== next) dialog.style.setProperty('--rf-recovery-height', next);
    };
    measure();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    observer?.observe(content);
    window.addEventListener('resize', measure);
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure); };
  }, [busy]);

  useEffect(() => {
    const root = document.documentElement, body = document.body, background = backgroundRef.current;
    const previous = { root: root.style.overflow, body: body.style.overflow, padding: body.style.paddingRight, inert: background?.inert, active: document.activeElement };
    const scrollbar = Math.max(0, window.innerWidth - root.clientWidth);
    if (scrollbar) body.style.paddingRight = ((parseFloat(window.getComputedStyle(body).paddingRight) || 0) + scrollbar) + 'px';
    root.style.overflow = 'hidden'; body.style.overflow = 'hidden';
    if (background) background.inert = true;
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (event) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (event.key === 'Escape') { event.preventDefault(); if (!latest.current.busy) latest.current.onClose(); return; }
      if (event.key !== 'Tab') return;
      if (latest.current.busy) { event.preventDefault(); dialog.focus(); return; }
      const items = Array.from(dialog.querySelectorAll(focusable)).filter(el => el.getClientRects().length);
      if (!items.length) { event.preventDefault(); dialog.focus(); return; }
      if (event.shiftKey && (document.activeElement === items[0] || !items.includes(document.activeElement))) { event.preventDefault(); items.at(-1).focus(); }
      else if (!event.shiftKey && (document.activeElement === items.at(-1) || !items.includes(document.activeElement))) { event.preventDefault(); items[0].focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      root.style.overflow = previous.root; body.style.overflow = previous.body; body.style.paddingRight = previous.padding;
      if (background) background.inert = previous.inert;
      if (previous.active?.isConnected) previous.active.focus({ preventScroll: true });
    };
  }, [standalone]);

  const popup = <div className={'rf-recovery-backdrop' + (standalone ? ' rf-recovery-standalone' : '')} onClick={e => { if (!standalone && e.target === e.currentTarget && !busy) onClose(); }}>
    <style>{css + feedbackStyles}</style>
    <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={!busy && title ? "rf-recovery-title" : undefined} aria-label={busy ? "ResearchFlow authentication" : title ? undefined : "ResearchFlow access"} tabIndex={-1} className="rf-recovery-dialog" data-phase={phase}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && event.animationName === 'rfRecoveryEnter') {
          event.currentTarget.style.animationName = 'none';
        }
      }}>
      <div className="rf-morph-surface" aria-hidden="true" />
      <FeedbackOrb />
      {busy && <span className="sr-only" role="status" aria-live="polite">{phase === 'sad' ? 'Request failed' : phase === 'smile' ? 'Request successful' : phase === 'logo' ? 'Finishing request' : 'Processing request'}</span>}
      <div ref={panelRef} className="rf-morph-form" aria-hidden={busy ? true : undefined}>
      {!standalone && <button ref={closeRef} type="button" disabled={busy} onClick={onClose} aria-label="Close authentication" className="rf-recovery-close focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 disabled:opacity-40"><RecoveryGlyph icon={X} size={19}/></button>}
      <div className="rf-recovery-scroll"><div ref={contentRef} className="rf-recovery-card">
        {standalone && <AuthToolbar onBack={onClose} disabled={busy} />}
        {title && <header className="rf-recovery-heading">{Icon && <span className={'rf-recovery-icon ' + (tone === 'emerald' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300')}><RecoveryGlyph icon={Icon} size={23}/></span>}<div className="min-w-0"><h1 id="rf-recovery-title">{title}</h1><p className="text-zinc-600 dark:text-zinc-400">{subtitle}</p></div></header>}
        <div key={title} className="rf-recovery-content">{children}</div>
      </div></div>
      </div>
    </section>
  </div>;
  return <>{!standalone && <div ref={backgroundRef} className="rf-recovery-background" aria-hidden="true"><Suspense fallback={<div className="min-h-svh bg-zinc-50 dark:bg-zinc-950"/>}><LandingPage/></Suspense></div>}{typeof document === 'undefined' ? popup : createPortal(popup, document.body)}</>;
}


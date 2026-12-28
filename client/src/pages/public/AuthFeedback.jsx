import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { toast } from 'sonner';

export const feedbackStyles = `/* Independent card and circular feedback: the card only fades.
   Only the submit button and the separate orb change size. */
.rf-recovery-dialog{--rf-motion:cubic-bezier(.22,1,.36,1);--rf-orb-size:48px;isolation:isolate;background:transparent;border-color:transparent;box-shadow:none}
.dark .rf-recovery-dialog{background:transparent;border-color:transparent;box-shadow:none}
.rf-recovery-dialog .rf-morph-surface{
  position:absolute;z-index:-1;inset:-1px;border-radius:inherit;background:#fff;
  border:1px solid #e8e8ed;box-shadow:0 24px 70px -20px #171b3966;
  opacity:1;transition:opacity 190ms ease;
}
.dark .rf-recovery-dialog .rf-morph-surface{background:#18181b;border-color:#3f3f46;box-shadow:0 25px 70px #0008}
.rf-recovery-dialog .rf-morph-form{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;opacity:1;transition:opacity 190ms ease,visibility 0s;}
.rf-recovery-dialog[data-phase]:not([data-phase="idle"]){outline:none;width:var(--rf-frozen-width,100%);height:var(--rf-frozen-height,var(--rf-recovery-height));}
.rf-recovery-dialog[data-phase="collapse"],.rf-recovery-dialog[data-phase="pending"]{--rf-orb-size:82px;--rf-time:420ms;}
.rf-recovery-dialog[data-phase="smile"],.rf-recovery-dialog[data-phase="sad"]{--rf-orb-size:108px;--rf-time:300ms;}
.rf-recovery-dialog[data-phase="logo"]{--rf-orb-size:148px;--rf-time:540ms;}
.rf-recovery-dialog:is([data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-morph-surface,
.rf-recovery-dialog:is([data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-morph-form{
  opacity:0;visibility:hidden;pointer-events:none;transition:opacity 190ms ease,visibility 0s 190ms;
}
.rf-recovery-dialog[data-phase="restore"] .rf-morph-surface,
.rf-recovery-dialog[data-phase="restore"] .rf-morph-form{opacity:1;visibility:visible;transition:opacity 350ms ease 120ms,visibility 0s 120ms;}
.rf-submit-morph{position:relative;display:flex;margin-inline:auto;transition:width 260ms var(--rf-motion),padding 260ms var(--rf-motion),opacity 160ms ease;}
.rf-submit-morph .rf-submit-label{display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;transition:opacity 140ms ease,transform 220ms var(--rf-motion);}
.rf-recovery-dialog:is([data-phase="press"],[data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-submit-morph{width:48px;padding-inline:0;opacity:1;}
.rf-recovery-dialog:is([data-phase="press"],[data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-submit-label{opacity:0;transform:scale(.85);}
.rf-orb{position:fixed;z-index:10;left:50%;top:50%;width:var(--rf-orb-size);height:var(--rf-orb-size);transform:translate(-50%,-50%);display:grid;place-items:center;pointer-events:none;opacity:0;
 transition:left var(--rf-time,520ms) var(--rf-motion),top var(--rf-time,520ms) var(--rf-motion),width var(--rf-time,520ms) var(--rf-motion),height var(--rf-time,520ms) var(--rf-motion),opacity 180ms ease;}
/* The orb is its own white circle, anchored to a single center. */
.rf-recovery-dialog .rf-orb{isolation:isolate;}
.rf-recovery-dialog .rf-orb::before{content:"";position:absolute;inset:0;z-index:-1;border-radius:50%;background:#fff;border:1px solid #e8e8ed;box-shadow:0 18px 55px -14px #12152c55;transition:background-color 220ms ease,border-color 220ms ease,box-shadow 220ms ease;}
.rf-recovery-dialog[data-phase="press"] .rf-orb::before{background:#3159d4;border-color:transparent;box-shadow:none;}
.dark .rf-recovery-dialog[data-phase="press"] .rf-orb::before{background:#4567d8;border-color:transparent;box-shadow:none;}
.rf-recovery-dialog[data-phase="press"] .rf-orb{left:var(--rf-button-x,50%);top:var(--rf-button-y,50%);opacity:1;transition:opacity 130ms ease 90ms;}
.rf-recovery-dialog:is([data-phase="collapse"],[data-phase="pending"],[data-phase="smile"],[data-phase="sad"],[data-phase="logo"]) .rf-orb{opacity:1;left:50%;top:50%;}
.rf-recovery-dialog[data-phase="restore"]{--rf-orb-size:108px;}
.rf-recovery-dialog[data-phase="restore"] .rf-orb{opacity:0;left:50%;top:50%;transition:opacity 230ms ease,width 520ms var(--rf-motion),height 520ms var(--rf-motion);}
.rf-orb-ring,.rf-orb-face,.rf-orb-logo{position:absolute;display:grid;place-items:center;transition:opacity 250ms ease,transform 450ms var(--rf-motion);}
.rf-orb-ring{inset:13px;opacity:1;transition:opacity 200ms ease,inset 520ms var(--rf-motion);}
.rf-orb-ring::before{content:"";position:absolute;inset:0;border:2px solid #e4e4e7;border-top-color:#3159d4;border-right-color:#8199ed;border-radius:50%;animation:rfOrbSpin .88s linear infinite;transition:border-color 240ms ease,border-width 240ms ease;}
.rf-recovery-dialog[data-phase="idle"] .rf-orb-ring::before,.rf-recovery-dialog:is([data-phase="smile"],[data-phase="sad"],[data-phase="restore"]) .rf-orb-ring::before{animation-play-state:paused;}
.rf-recovery-dialog[data-phase="press"] .rf-orb-ring{inset:14px;}
.rf-recovery-dialog[data-phase="press"] .rf-orb-ring::before{border-width:2px;border-color:#ffffff55;border-top-color:white;border-right-color:white;}

.dark .rf-recovery-dialog[data-phase="press"] .rf-orb-ring::before{border-color:#ffffff55;border-top-color:white;border-right-color:white;}
.rf-recovery-dialog[data-phase="restore"] .rf-orb-ring{opacity:0;}
.rf-recovery-dialog[data-phase="smile"] .rf-orb-ring::before{border-color:#05966930;}
.rf-recovery-dialog[data-phase="sad"] .rf-orb-ring::before{border-color:#e11d4830;}


.rf-recovery-dialog[data-phase="logo"] .rf-orb-ring{inset:12px;opacity:1;}


.rf-orb-bot{position:absolute;inset:28%;display:grid;place-items:center;pointer-events:none;opacity:0;transform:scale(.82);transition:opacity 110ms ease,transform 220ms var(--rf-motion);}
.rf-orb-bot img{display:block;width:100%;height:100%;object-fit:contain;user-select:none;}

.rf-recovery-dialog:is([data-phase="collapse"],[data-phase="pending"]) .rf-orb-bot{opacity:1;transform:scale(1);transition:opacity 170ms ease 60ms,transform 260ms var(--rf-motion) 60ms;}

.rf-recovery-dialog:is([data-phase="collapse"],[data-phase="pending"]) .rf-orb-bot img{animation:rfBotBreathe 1.65s ease-in-out infinite;transform-origin:center;}
@keyframes rfBotBreathe{0%,100%{transform:scale(1)}50%{transform:scale(1.075)}}
.rf-orb-face{inset:14%;border-radius:50%;opacity:0;transform:scale(.72);color:#059669;background:transparent;}
.rf-orb-face img,.rf-orb-face svg{position:absolute;display:block;width:100%;height:100%;object-fit:contain;user-select:none;}
.rf-orb-face .rf-orb-mascot{inset:0;opacity:0;}
.rf-orb-face .rf-orb-face-fallback{inset:10%;width:80%;height:80%;}
.rf-orb-face[data-mascot-ready="true"] .rf-orb-mascot{opacity:1;}
.rf-orb-face[data-mascot-ready="true"] .rf-orb-face-fallback{visibility:hidden;}
.rf-orb-face--sad{color:#e11d48;}


.rf-recovery-dialog[data-phase="smile"] .rf-orb-face--smile,.rf-recovery-dialog[data-phase="sad"] .rf-orb-face--sad{opacity:1;transform:scale(1);transition:opacity 170ms ease 80ms,transform 290ms cubic-bezier(.18,.8,.25,1.12) 80ms;}

.rf-orb-logo{inset:20%;opacity:0;transform:scale(.82);border-radius:50%;overflow:hidden;}
.rf-orb-logo img{width:100%;height:100%;object-fit:contain;border-radius:50%;}
.rf-orb-logo .rf-logo-fallback{display:none;font-size:32px;font-weight:750;letter-spacing:-.06em;color:#3159d4;}
.rf-orb-logo[data-missing="true"] img{display:none;}.rf-orb-logo[data-missing="true"] .rf-logo-fallback{display:block;}
.rf-recovery-dialog[data-phase="logo"] .rf-orb-logo{opacity:1;transform:scale(1);transition:opacity 240ms ease 130ms,transform 380ms var(--rf-motion) 130ms;}
.rf-orb-halo{position:absolute;inset:0;border:1.5px solid #8399f3;border-radius:50%;opacity:0;}
.rf-recovery-dialog[data-phase="logo"] .rf-orb-halo{animation:rfOrbRipple 580ms 100ms var(--rf-motion) both;}
.rf-recovery-dialog[data-phase="logo"] .rf-orb-halo--two{animation-delay:210ms;}
.rf-recovery-dialog[data-phase="logo"] .rf-orb::before{animation:rfOrbGlint 600ms 100ms ease-out both;}
@keyframes rfOrbSpin{to{transform:rotate(360deg)}}
@keyframes rfOrbRipple{0%{opacity:0;transform:scale(.9)}20%{opacity:.42}100%{opacity:0;transform:scale(1.58)}}

@keyframes rfOrbGlint{0%,100%{box-shadow:0 18px 55px -14px #12152c55}45%{box-shadow:0 16px 48px -12px #3159d466}}
@media(max-height:420px){.rf-recovery-dialog[data-phase="logo"]{--rf-orb-size:120px}}


@media(prefers-reduced-motion:reduce){.rf-recovery-backdrop *,.rf-recovery-backdrop *::before,.rf-recovery-backdrop *::after{animation:none!important;transition-duration:0ms!important;transition-delay:0ms!important}}
`;

// The fast path still shows every meaningful feedback state. Slow network
// requests keep spinning without adding another artificial loading timer.
export const AUTH_MOTION = Object.freeze({
  press: 270, collapse: 440, smile: 520, sad: 600, logo: 820, restore: 500,
});
export const FAST_MOTION = Object.freeze({ smile: 440, sad: 540, logo: 700 });
export const REDUCED_MOTION = Object.freeze({
  press: 40, collapse: 60, smile: 280, sad: 340, logo: 320, restore: 50,
});
export const authMotionDuration = (phase, reduced, fast = false) =>
  reduced ? REDUCED_MOTION[phase] : (fast && FAST_MOTION[phase]) || AUTH_MOTION[phase] || 0;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

/* Keep the final branded orb above the next route for a short crossfade.
   This overlay is purely decorative, never intercepts interaction, does not
   depend on dashboard internals, and self-removes even if routing stalls. */
export function beginAuthRouteReveal(dialog) {
  if (!dialog || typeof document === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const source = dialog.querySelector('.rf-orb');
  if (!source) return;
  const rect = source.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  document.querySelector('[data-rf-route-reveal]')?.remove();

  const overlay = document.createElement('div');
  overlay.setAttribute('data-rf-route-reveal', '');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:1000;pointer-events:none;display:grid;place-items:center;background:rgba(18,20,29,.48);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);opacity:1;visibility:hidden;transition:opacity 280ms cubic-bezier(.22,1,.36,1);';
  const orb = document.createElement('div');
  orb.style.cssText = 'position:relative;box-sizing:border-box;border-radius:50%;background:#fff;border:1px solid #e8e8ed;box-shadow:0 18px 55px -14px #12152c55;display:grid;place-items:center;';
  orb.style.width = rect.width + 'px';
  orb.style.height = rect.height + 'px';
  const ring = document.createElement('span');
  ring.style.cssText = 'position:absolute;inset:11px;box-sizing:border-box;border-radius:50%;border:2px solid #e4e4e7;border-top-color:#3159d4;border-right-color:#8199ed;';
  const sourceRing = source.querySelector('.rf-orb-ring');
  if (sourceRing) {
    const angle = getComputedStyle(sourceRing, '::before').transform;
    if (angle && angle !== 'none') ring.style.transform = angle;
  }
  const logo = source.querySelector('.rf-orb-logo img');
  const logoFailed = source.querySelector('.rf-orb-logo')?.dataset.missing === 'true';
  let brand;
  if (logo && !logoFailed) {
    brand = logo.cloneNode(false);
    brand.style.cssText = 'position:absolute;inset:20%;width:60%;height:60%;object-fit:contain;border-radius:50%;display:block;';
  } else {
    brand = document.createElement('span');
    brand.textContent = 'RF';
    brand.style.cssText = 'font:750 32px/1 Inter,system-ui,sans-serif;letter-spacing:-.06em;color:#3159d4;';
  }
  orb.append(ring, brand);
  overlay.append(orb);
  document.body.append(overlay);

  let frame = 0, timer = 0, finished = false, observer;
  const cleanup = () => {
    observer?.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    overlay.remove();
  };
  const fade = () => {
    if (finished || !overlay.isConnected) return cleanup();
    finished = true;
    clearTimeout(timer);
    overlay.style.opacity = '0';
    overlay.addEventListener('transitionend', cleanup, { once:true });
    timer = window.setTimeout(cleanup, 340);
  };
  const reveal = () => {
    if (dialog.isConnected || !overlay.isConnected || finished) return;
    observer?.disconnect();
    clearTimeout(timer);
    // The old overlay is gone. Show exactly one logo over the destination,
    // then crossfade after a paint without blocking the router.
    overlay.style.visibility = 'visible';
    frame = requestAnimationFrame(() => { frame = requestAnimationFrame(fade); });
    timer = window.setTimeout(fade, 360);
  };
  // Watch the portaled backdrop's removal, before the next browser paint.
  // If navigation stalls, discard the hidden overlay rather than cover the form.
  observer = new MutationObserver(reveal);
  observer.observe(document.body, { childList:true, subtree:true });
  timer = window.setTimeout(cleanup, 1200);
  reveal();

}

/* Route-to-route modal motion. This is intentionally separate from the
   submit/orb animation: only an explicit auth/recovery navigation uses it.
   Native snapshots keep the backdrop and the card on screen, even though
   React Router unmounts the outgoing portal. No router upgrade is required. */
const AUTH_ROUTE_STYLE_ID = 'rf-auth-route-motion';
let authRouteTransition = null;

const authRouteMotionCSS = `
html[data-rf-auth-route-motion] :is(.rf-auth-dialog,.rf-recovery-dialog) {
  view-transition-name: rf-auth-modal;
  animation: none !important;
  transition: none !important;
}
html[data-rf-auth-route-motion] :is(.rf-auth-dialog,.rf-recovery-dialog) > .rf-morph-form {
  view-transition-name: rf-auth-content;
}
html[data-rf-auth-route-motion] .rf-recovery-content { animation: none !important; }

html[data-rf-auth-route-motion]::view-transition-group(root) {
  animation-duration: 420ms;
  z-index: 0;
}
html[data-rf-auth-route-motion]::view-transition-old(root) {
  animation: none;
  opacity: 1;
  mix-blend-mode: normal;
}
html[data-rf-auth-route-motion]::view-transition-new(root) {
  animation: rfRouteFadeIn 300ms 120ms ease both;
  mix-blend-mode: normal;
}
html[data-rf-auth-route-motion]::view-transition-group(rf-auth-modal),
html[data-rf-auth-route-motion]::view-transition-group(rf-auth-content) {
  animation-duration: 420ms;
  animation-timing-function: cubic-bezier(.22,1,.36,1);
}
html[data-rf-auth-route-motion]::view-transition-group(rf-auth-modal) { z-index: 1; }
html[data-rf-auth-route-motion]::view-transition-group(rf-auth-content) { z-index: 2; }
html[data-rf-auth-route-motion]::view-transition-old(rf-auth-modal),
html[data-rf-auth-route-motion]::view-transition-new(rf-auth-modal),
html[data-rf-auth-route-motion]::view-transition-old(rf-auth-content),
html[data-rf-auth-route-motion]::view-transition-new(rf-auth-content) {
  width: 100%;
  height: 100%;
  object-fit: fill;
  mix-blend-mode: normal;
}
html[data-rf-auth-route-motion]::view-transition-old(rf-auth-modal) {
  animation: none;
  opacity: 1;
}
html[data-rf-auth-route-motion]::view-transition-new(rf-auth-modal) {
  animation: rfRouteFadeIn 420ms ease both;
}
html[data-rf-auth-route-motion]::view-transition-old(rf-auth-content) {
  animation: rfRouteFadeOut 140ms ease both;
}
html[data-rf-auth-route-motion]::view-transition-new(rf-auth-content) {
  animation: rfRouteFadeIn 240ms 180ms ease both;
}
@keyframes rfRouteFadeIn { from { opacity: 0; } to { opacity: 1; } }
@keyframes rfRouteFadeOut { from { opacity: 1; } to { opacity: 0; } }
`;

export function navigateAuthModal(navigate, to, options = {}, destination = 'auth') {
  const next = () => navigate(to, options);
  if (typeof document === 'undefined') return next();

  const root = document.documentElement;
  const source = document.querySelector('.rf-auth-dialog[data-phase="idle"],.rf-recovery-dialog[data-phase="idle"]');
  const selector = destination === 'recovery' ? '.rf-recovery-dialog' : '.rf-auth-dialog';
  if (!source || source.matches(selector) ||
      typeof document.startViewTransition !== 'function' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return next();

  if (authRouteTransition) return; // Ignore duplicate clicks during a route handoff.

  const style = document.createElement('style');
  style.id = AUTH_ROUTE_STYLE_ID;
  style.textContent = authRouteMotionCSS;
  document.head.append(style);
  root.setAttribute('data-rf-auth-route-motion', '');

  let navigated = false;
  let transition;
  const navigateOnce = () => {
    if (navigated) return;
    navigated = true;
    return next();
  };
  const cleanup = () => {
    if (authRouteTransition === transition) authRouteTransition = null;
    root.removeAttribute('data-rf-auth-route-motion');
    style.remove();
  };

  try {
    transition = document.startViewTransition(async () => {
      // BrowserRouter and DataRouter can commit at different times. Wait for
      // the actual destination portal, not an arbitrary animation delay.
      flushSync(() => { navigateOnce(); });
      await new Promise(resolve => {
        let observer;
        let timeout;
        const settle = () => {
          observer?.disconnect();
          window.clearTimeout(timeout);
          resolve();
        };
        const check = () => {
          const target = document.querySelector(selector);
          if (!target || target === source || source.isConnected) return false;
          // Prevent the destination's normal mount animation from starting
          // again when the temporary View Transition stylesheet is removed.
          target.style.animationName = 'none';
          const content = target.querySelector('.rf-recovery-content');
          if (content) content.style.animationName = 'none';
          settle();
          return true;
        };
        if (check()) return;
        observer = new MutationObserver(check);
        observer.observe(document.body, { childList: true, subtree: true });
        timeout = window.setTimeout(() => {
          // Lazy or redirected routes must never leave the UI frozen.
          transition?.skipTransition();
          settle();
        }, 600);
        check();
      });
    });
    authRouteTransition = transition;
    // A browser may skip snapshots (background tabs, resize, unsupported
    // capture). Its update callback still navigates normally.
    transition.ready.catch(() => {});
    transition.updateCallbackDone.catch(() => {});
    transition.finished.then(cleanup, cleanup);
    return transition.finished.catch(() => {});
  } catch {
    cleanup();
    return navigateOnce();
  }
}

export function authModalLink(event, navigate, to, options, destination) {
  // Preserve normal link behavior: opening in another tab/window, keyboard
  // activation, browser context menus, and modified clicks.
  if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey ||
      (event.currentTarget.target && event.currentTarget.target !== '_self')) return;
  event.preventDefault();
  return navigateAuthModal(navigate, to, options, destination);
}

// Request and animation start together. An API result never skips a feedback phase.
export function useAuthFeedback() {
  const [phase, setPhase] = useState('idle');
  const running = useRef(false);
  const mounted = useRef(false);
  const generation = useRef(0);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; generation.current += 1; running.current = false; };
  }, []);
  async function run(work, { onSuccess, errorMessage = 'Something went wrong. Please try again.', navigateOnSuccess = false } = {}) {
    if (running.current || !mounted.current) return false;
    running.current = true;
    const id = ++generation.current;
    const current = () => mounted.current && generation.current === id;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let fast = false;
    const advance = async (next, duration = 0) => {
      if (!current()) return false;
      flushSync(() => setPhase(next));
      if (duration) await wait(authMotionDuration(next, reduced, fast));
      return current();
    };
    const intro = async () => {
      if (!await advance('press', AUTH_MOTION.press)) return false;
      if (!await advance('collapse', AUTH_MOTION.collapse)) return false;
      return advance('pending');
    };
    let settled = false;
    const request = Promise.resolve().then(work).then(
      value => { settled = true; return { ok:true,value }; },
      error => { settled = true; return { ok:false,error }; },
    );
    const motion = intro().then(ready => { fast = settled; return ready; });
    const [ready, result] = await Promise.all([motion, request]);
    if (!ready || !current()) return false;
    if (!result.ok) {
      if (!await advance('sad', AUTH_MOTION.sad)) return false;
      const restoration = advance('restore', AUTH_MOTION.restore);
      if (!reduced) await wait(120);
      if (!current()) return false;
      toast.error(result.error?.message || errorMessage);
      if (!await restoration || !current()) return false;
      running.current = false;
      flushSync(() => setPhase('idle'));
      return false;
    }
    if (!await advance('smile', AUTH_MOTION.smile)) return false;
    if (!await advance('logo', AUTH_MOTION.logo)) return false;
    if (navigateOnSuccess) {
      try { beginAuthRouteReveal(document.querySelector('.rf-recovery-dialog[data-phase="logo"]')); } catch { /* Decorative only. */ }
      onSuccess?.(result.value);
      return true; // leave the logo visible until routing unmounts this page
    }
    if (!await advance('restore', AUTH_MOTION.restore)) return false;
    running.current = false;
    flushSync(() => { setPhase('idle'); onSuccess?.(result.value); });
    return true;
  }
  return { phase, busy: phase !== 'idle', running, run };
}

// Both images mount eagerly while the form is visible, so the first
// authentication result does not have to wait for its mascot asset.
function MascotFace({ kind }) {
  const isSad = kind === 'sad';
  const imageRef = useRef(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const image = imageRef.current;
    if (image?.complete && image.naturalWidth > 0) setReady(true);
  }, []);
  return (
    <div className={'rf-orb-face rf-orb-face--' + kind} data-mascot-ready={ready ? 'true' : 'false'}>
      <img ref={imageRef} className="rf-orb-mascot" src={isSad ? '/sad.png' : '/smile.png'}
        alt="" aria-hidden="true" draggable={false} loading="eager" decoding="async"
        onLoad={() => setReady(true)} onError={() => setReady(false)} />
      <svg className="rf-orb-face-fallback" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="2" />
        <circle cx="17" cy="19" r="2.4" fill="currentColor" />
        <circle cx="31" cy="19" r="2.4" fill="currentColor" />
        <path d={isSad ? 'M15 33 Q24 22 33 33' : 'M15 27 Q24 39 33 27'}
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function FeedbackOrb() {
  const [logoMissing, setLogoMissing] = useState(false);
  return (
        <div className="rf-orb" aria-hidden="true">
          <span className="rf-orb-halo" />
          <span className="rf-orb-halo rf-orb-halo--two" />
          <div className="rf-orb-ring" />
          <div className="rf-orb-bot" aria-hidden="true">
            <img src="/chatBot.png" alt="" draggable={false}
              onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} />
          </div>
          <MascotFace kind="smile" />
          <MascotFace kind="sad" />
          <div className="rf-orb-logo" data-missing={logoMissing ? 'true' : 'false'}>
            <img src="/researchFlow3.png" alt="" draggable={false} onError={() => setLogoMissing(true)} />
            <span className="rf-logo-fallback">RF</span>
          </div>
        </div>
  );
}

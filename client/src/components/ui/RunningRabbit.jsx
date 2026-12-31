import { useEffect, useId, useRef, useState } from 'react';

// Shared ResearchFlow rabbit animation, based on the existing Join Project indicator.
const rabbitStyles = `
  .rf-running-rabbit-track {
    display:inline-flex;position:relative;flex:0 0 42px;width:42px;height:27px;
    align-items:center;justify-content:center;color:inherit;pointer-events:none;
  }
  .rf-running-rabbit-runner {
    position:absolute;left:7px;top:2px;width:30px;height:24px;
    transform-origin:50% 75%;animation:rfRunningRabbitGallop .58s ease-in-out infinite;
  }
  .rf-running-rabbit-runner > span {position:absolute;display:block;background:currentColor;}
  .rf-running-rabbit-body {left:5px;top:10px;width:20px;height:11px;border-radius:65% 55% 46% 55%;transform:rotate(-10deg);}
  .rf-running-rabbit-head {left:20px;top:6px;width:10px;height:10px;border-radius:58% 58% 50% 55%;}
  .rf-running-rabbit-eye {left:26px;top:9px;width:2px;height:2px;border-radius:50%;background:var(--rf-rabbit-eye,#3d5875)!important;}
  .rf-running-rabbit-ear {top:-1px;width:4px;height:11px;border-radius:80% 80% 55% 55%;transform-origin:50% 90%;}
  .rf-running-rabbit-ear.back {left:20px;transform:rotate(-35deg);animation:rfRunningRabbitEarBack .58s ease-in-out infinite;}
  .rf-running-rabbit-ear.front {left:24px;transform:rotate(-16deg);animation:rfRunningRabbitEar .58s ease-in-out infinite;}
  .rf-running-rabbit-tail {left:1px;top:11px;width:7px;height:7px;border-radius:50%;}
  .rf-running-rabbit-leg {height:4px;border-radius:999px;transform-origin:70% 50%;}
  .rf-running-rabbit-leg.hind {left:3px;top:18px;width:14px;animation:rfRunningRabbitHind .58s ease-in-out infinite;}
  .rf-running-rabbit-leg.fore {left:20px;top:16px;width:10px;animation:rfRunningRabbitFore .58s ease-in-out infinite;}
  .rf-running-rabbit-speed {position:absolute;left:0;top:11px;width:7px;height:1.5px;border-radius:2px;background:currentColor;opacity:.62;animation:rfRunningRabbitTrail .58s linear infinite;}
  .rf-running-rabbit-speed.second {top:17px;width:5px;animation-delay:.19s;}
  @keyframes rfRunningRabbitGallop {0%,100%{transform:translate(0,1px) rotate(5deg) scale(.94,1.04);}35%{transform:translate(2px,-3px) rotate(-9deg) scale(1.06,.96);}68%{transform:translate(4px,-1px) rotate(1deg) scale(1.03,1);}}
  @keyframes rfRunningRabbitHind {0%,100%{transform:rotate(-36deg) translateX(3px);}35%{transform:rotate(19deg) translateX(-4px);}68%{transform:rotate(6deg) translateX(-1px);}}
  @keyframes rfRunningRabbitFore {0%,100%{transform:rotate(48deg) translateX(-2px);}35%{transform:rotate(-12deg) translateX(3px);}68%{transform:rotate(24deg) translateX(2px);}}
  @keyframes rfRunningRabbitEar {0%,100%{transform:rotate(-16deg);}35%{transform:rotate(-39deg);}68%{transform:rotate(-24deg);}}
  @keyframes rfRunningRabbitEarBack {0%,100%{transform:rotate(-35deg);}35%{transform:rotate(-53deg);}68%{transform:rotate(-40deg);}}
  @keyframes rfRunningRabbitTrail {0%{transform:translateX(4px);opacity:0;}40%{opacity:.7;}100%{transform:translateX(-4px);opacity:0;}}
  .rf-rabbit-label {display:inline-grid;align-items:center;justify-items:center;white-space:nowrap;}
  .rf-rabbit-label > span {grid-area:1/1;white-space:nowrap;}
  @media (prefers-reduced-motion: reduce) {
    .rf-running-rabbit-track *, .rf-running-rabbit-runner {animation:none!important;}
    .rf-running-rabbit-speed {display:none;}
  }
`;

// Idle state ke liye premium baitha hua rabbit.
function PremiumRabbit({ size, eyeColor, className }) {
  const id = "rf-fur-" + useId().replace(/:/g, "");
  return (
    <svg className={`rf-rabbit-mascot rf-rabbit-idle ${className}`} width={size} height={(size * 30) / 42} viewBox="0 0 42 30" aria-hidden="true" style={{ flex: "0 0 auto", verticalAlign: "middle", pointerEvents: "none" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.72" />
        </linearGradient>
      </defs>
      <path opacity="0.6" d="M25.5 11C21 8 18 3 20 1.3C22.5-.2 27 4.5 28.5 10Z" fill="currentColor" />
      <g fill={`url(#${id})`}>
        <circle cx="10" cy="23.5" r="3.6" />
        <path d="M31 9C35 9.5 37.8 12.5 37.2 15.2C36.7 17.3 34.5 17.9 32.6 18C33.2 20.5 32.6 23 32 25C32 26.3 35 26 35.3 27.6C35.5 28.6 34.7 29.2 33.3 29.2H17C12 29.2 9.3 26 10.2 22C11.4 16.8 16.5 14.2 22 14.2C23.8 14.2 24.2 13 24.8 11.8C26 9.7 28.3 8.7 31 9Z" />
        <path d="M27.8 10C26.5 5 27.8.6 30.4.6C33.2.8 33 6 31.2 10.5Z" />
      </g>
      <path d="M29.3 8.5C28.6 5.5 29.1 3 30.2 2.6C31.4 2.8 31.2 5.8 30.4 8.6Z" fill={eyeColor} opacity="0.35" />
      <path d="M17.5 28C16.5 22.5 22.5 19.5 27 23.5" fill="none" stroke={eyeColor} strokeOpacity="0.4" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="31.8" cy="13" r="1.15" fill={eyeColor} />
    </svg>
  );
}

export default function RunningRabbit({ size = 42, className = "", eyeColor = "var(--rf-rabbit-eye-default, #3d5875)", running = true }) {
  if (!running) return <PremiumRabbit size={size} eyeColor={eyeColor} className={className} />;
  const scale = size / 42;
  return (
    <span aria-hidden="true" className={`rf-rabbit-mascot rf-rabbit-active ${className}`} style={{ display: 'inline-flex', position: 'relative', flex: '0 0 auto', width: size, height: 27 * scale, verticalAlign: 'middle', pointerEvents: 'none', '--rf-rabbit-eye': eyeColor }}>
      <style>{rabbitStyles}</style>
      <span className="rf-running-rabbit-track" style={{ position: 'absolute', top: 0, left: 0, transform: 'scale(' + scale + ')', transformOrigin: 'top left' }}>
        <span className="rf-running-rabbit-speed"/>
        <span className="rf-running-rabbit-speed second"/>
        <span className="rf-running-rabbit-runner">
          <span className="rf-running-rabbit-tail"/>
          <span className="rf-running-rabbit-leg hind"/>
          <span className="rf-running-rabbit-leg fore"/>
          <span className="rf-running-rabbit-ear back"/>
          <span className="rf-running-rabbit-ear front"/>
          <span className="rf-running-rabbit-body"/>
          <span className="rf-running-rabbit-head"/>
          <span className="rf-running-rabbit-eye"/>
        </span>
      </span>
    </span>
  );
}

// Reusable refresh control. Pass the actual request's fetching state.
export function RabbitRefreshButton({
  refreshing = false,
  onClick,
  disabled = false,
  label = "Refresh",
  busyLabel = "Refreshing…",
  refreshingLabel = "Refreshing…",
  minimumBusyMs = 450,
  iconOnly = false,
  size = 30,
  className,
  eyeColor,
  ...buttonProps
}) {
  // Keep feedback visible even for instant/cached requests; do not delay the request itself.
  const [localBusy, setLocalBusy] = useState(false);
  const lock = useRef(false);
  const mounted = useRef(true);
  const busy = Boolean(refreshing || localBusy);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const handleClick = async (event) => {
    if (busy || disabled || lock.current || !onClick) return;
    lock.current = true;
    setLocalBusy(true);
    const started = Date.now();
    try {
      await onClick(event);
    } finally {
      const remaining = Math.max(0, minimumBusyMs - (Date.now() - started));
      if (remaining) await new Promise(resolve => setTimeout(resolve, remaining));
      lock.current = false;
      if (mounted.current) setLocalBusy(false);
    }
  };
  const defaultClass = "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700";
  return (
    <button
      {...buttonProps}
      type="button"
      onClick={handleClick}
      disabled={disabled || busy}
      aria-busy={busy}
      aria-label={busy ? busyLabel : (buttonProps["aria-label"] || label)}
      title={busy ? busyLabel : (buttonProps.title || label)}
      className={className ?? defaultClass}
      style={{ ...buttonProps.style, ...(busy ? { cursor: "wait", opacity: 1 } : {}) }}
    >
      <RunningRabbit running={busy} size={size} eyeColor={eyeColor} />
      {/* Label styles idle state mein bhi chahiye, jab running rabbit mounted nahi hota. */}
      <style>{rabbitStyles}</style>
      {!iconOnly && (
        <span className="rf-rabbit-label">
          <span aria-hidden={busy || undefined} style={{ visibility: busy ? "hidden" : "visible" }}>{label}</span>
          <span aria-hidden={!busy || undefined} style={{ visibility: busy ? "visible" : "hidden" }}>{refreshingLabel}</span>
        </span>
      )}
      <span className="sr-only" role="status">{busy ? busyLabel : ""}</span>
    </button>
  );
}
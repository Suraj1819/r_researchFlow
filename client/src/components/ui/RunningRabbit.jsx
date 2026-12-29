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
  @media (prefers-reduced-motion: reduce) {
    .rf-running-rabbit-track *, .rf-running-rabbit-runner {animation:none!important;}
    .rf-running-rabbit-speed {display:none;}
  }
`;

export default function RunningRabbit({ size = 42, className = "", eyeColor = "#3d5875" }) {
  const scale = size / 42;
  return (
    <span aria-hidden="true" className={className} style={{ display: 'inline-flex', position: 'relative', flex: '0 0 auto', width: size, height: 27 * scale, verticalAlign: 'middle', pointerEvents: 'none', '--rf-rabbit-eye': eyeColor }}>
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

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RecoveryModal, { recoveryAction } from './RecoveryModal';

export const authAction = recoveryAction;
export const authLink = 'rounded-md font-semibold text-[#3159d4] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 dark:text-indigo-300';

export function BrandMark({ size = 40 }) {
  const [missing, setMissing] = useState(false);
  return missing
    ? <span style={{width:size,height:size}} className="grid shrink-0 place-items-center rounded-xl bg-zinc-950 font-bold text-white dark:bg-zinc-100 dark:text-zinc-950" aria-label="ResearchFlow">RF</span>
    : <img src="/researchFlow3.png" width={size} height={size} className="shrink-0 rounded-full object-contain" alt="ResearchFlow" onError={() => setMissing(true)}/>;
}
export default function ResearchFlowAuthFrame({ children, title, subtitle, icon, tone, busy=false, phase='idle', onClose }) {
  const navigate = useNavigate();
  return <RecoveryModal title={title} subtitle={subtitle} icon={icon} tone={tone} busy={busy} phase={phase} onClose={onClose || (() => navigate('/',{replace:true}))}>{children}</RecoveryModal>;
}
export function AuthHeading({ icon: Icon, title, children }) {
  return <div className="rf-recovery-heading">
    <span className="rf-recovery-icon bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300">{Icon ? <Icon size={23} aria-hidden="true"/> : <BrandMark size={40}/>}</span>
    <div className="min-w-0"><h1>{title}</h1>{children && <p className="text-zinc-600 dark:text-zinc-400">{children}</p>}</div>
  </div>;
}

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient, useIsFetching } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  Activity as SvgActivity, AlertCircle as SvgAlertCircle, ArrowRight as SvgArrowRight, Bell as SvgBell, CalendarDays as SvgCalendarDays, CheckCircle2 as SvgCheckCircle2,
  ChevronLeft as SvgChevronLeft, ChevronRight as SvgChevronRight, Clock as SvgClock, ClipboardList as SvgClipboardList, FileText as SvgFileText, FolderKanban as SvgFolderKanban,
  FolderOpen as SvgFolderOpen, Flag as SvgFlag, GraduationCap as SvgGraduationCap, LayoutDashboard as SvgLayoutDashboard, Pause as SvgPause, Play as SvgPlay, Plus as SvgPlus,
  RotateCcw as SvgRotateCcw, Search as SvgSearch, Timer as SvgTimerIcon, Users as SvgUsers, UserRound as SvgUserRound,
  Settings as SvgSettings, TrendingUp as SvgTrendingUp, BookOpen as SvgBookOpen, Hash as SvgHash, Lightbulb as SvgLightbulb, Mail as SvgMail, Layers as SvgLayers,
} from './DashboardSolidIcons';
import RunningRabbit, { RabbitRefreshButton } from '../../components/ui/RunningRabbit';

import StudentGroupBreadcrumb from './StudentGroupBreadcrumb';
import { api } from '../../lib/api';
import { useProjectJoinRequests } from '../../lib/projectJoinRequests';
import { useAuth } from '../../features/auth/AuthContext';
import { formatDate, cn } from '../../lib/utils';
import { supabase } from '../../lib/supabase';

function pngIcon(file, Fallback, flip = false) {
  return function DashboardIcon({ size = 16, className = '', ...props }) {
    const [ready, setReady] = useState(false);
    const url = `/researchFlowIcons/${file}`;
    return <span aria-hidden="true" className={`inline-grid shrink-0 align-middle ${className}`} style={{width:size,height:size,gridTemplate:'100% / 100%'}}>
      <img src={url} alt="" width={size} height={size} decoding="async" draggable={false} onLoad={()=>setReady(true)} onError={()=>setReady(false)} style={{gridArea:'1 / 1',opacity:0,pointerEvents:'none'}} />
      {ready ? <span style={{gridArea:'1 / 1',background:'currentColor',mask:`url(${url}) center / contain no-repeat`,WebkitMask:`url(${url}) center / contain no-repeat`,transform:flip?'scaleX(-1)':undefined}}/> : <Fallback size={size} {...props} style={{gridArea:'1 / 1'}}/>}
    </span>;
  };
}
const Activity = pngIcon('rf-activity.png', SvgActivity);
const AlertCircle = pngIcon('rf-alert-circle.png', SvgAlertCircle);
const ExpiredWarning = pngIcon('rf-expired-warning.png', SvgAlertCircle);
const ArrowRight = pngIcon('rf-arrow-right.png', SvgArrowRight);
const Bell = pngIcon('rf-bell.png', SvgBell);
const CalendarDays = pngIcon('rf-calendar-days.png', SvgCalendarDays);
const CheckCircle2 = pngIcon('rf-check-circle2.png', SvgCheckCircle2);
const ChevronLeft = pngIcon('rf-chevron-right.png', SvgChevronLeft, true);
const ChevronRight = pngIcon('rf-chevron-right.png', SvgChevronRight);
const Clock = pngIcon('rf-clock.png', SvgClock);
const ClipboardList = pngIcon('rf-clipboard-list.png', SvgClipboardList);
const FileText = pngIcon('rf-file-text.png', SvgFileText);
const FolderKanban = pngIcon('rf-folder-kanban.png', SvgFolderKanban);
const FolderOpen = pngIcon('rf-projects.png', SvgFolderOpen);
const Flag = pngIcon('rf-deadline.png', SvgFlag);
const GraduationCap = pngIcon('rf-graduation-cap.png', SvgGraduationCap);
const LayoutDashboard = pngIcon('rf-dashboard.png', SvgLayoutDashboard);
const Pause = pngIcon('rf-pause.png', SvgPause);
const Play = pngIcon('rf-play.png', SvgPlay);
const Plus = pngIcon('rf-plus.png', SvgPlus);
const RotateCcw = pngIcon('rf-rotate-ccw.png', SvgRotateCcw);
const Search = pngIcon('rf-search.png', SvgSearch);
const TimerIcon = pngIcon('rf-clock.png', SvgTimerIcon);
const Users = pngIcon('rf-users.png', SvgUsers);
const UserRound = pngIcon('rf-user-round.png', SvgUserRound);
const Settings = pngIcon('rf-settings.png', SvgSettings);
const TrendingUp = pngIcon('rf-trending-up.png', SvgTrendingUp);
const BookOpen = pngIcon('rf-book-open.png', SvgBookOpen);
const Hash = pngIcon('rf-hash.png', SvgHash);
const Lightbulb = pngIcon('rf-project-ideas.png', SvgLightbulb);
const Mail = pngIcon('rf-mail.png', SvgMail);
const Layers = pngIcon('rf-layers.png', SvgLayers);

const dashboardBreadcrumb = [{ label: 'Dashboard', icon: LayoutDashboard }];
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/* -------------------------------------------------------
   Styles (Workspace Container, Grid & Responsive Rules)
------------------------------------------------------- */

const dashboardStyles = `
  .student-dashboard {
    padding-block-start: 0.35rem;
    inline-size: 100%;
    max-inline-size: 100%;
    min-inline-size: 0;
    box-sizing: border-box;
    container: student-dashboard / inline-size;
    padding-inline: clamp(0.45rem, 1.2%, 1.25rem);
    overflow-wrap: break-word;
    word-break: normal;
  }
  .student-dashboard { --dash-card-radius: 28px; --dash-inner-radius: 20px; }
  @media (min-width: 640px) {
    .student-dashboard { --dash-card-radius: 34px; --dash-inner-radius: 24px; }
  }
  .student-dashboard :is(.dash-card,.dash-panel) {
    border-radius: var(--dash-card-radius);
    box-shadow:none;
  }
  .student-dashboard .dash-inner-card { border-radius: var(--dash-inner-radius); }
  .dash-header-main { flex: 1 1 16rem; min-width: 0; overflow-wrap: break-word; }
  .dash-header-actions {
    display: grid; grid-template-columns: repeat(2,minmax(0,1fr));
    gap: .5rem; width: 100%; min-width: 0;
  }
  .dash-header-actions > :is(button,a) { width:100%; min-width:0; }
  .dash-header-actions .dash-new-project { grid-column: 1 / -1; }
  .dash-header-actions .dash-auto-refresh { display: none; }
  @container student-dashboard (min-width: 44rem) {
    .dash-header-actions { display:flex; flex-wrap:wrap; align-items:center; width:auto; max-width:100%; }
    .dash-header-actions > :is(button,a) { width:auto; }
    .dash-ghost-actions > span { width: 112px; }
    .dash-ghost-actions > .dash-new-project { width: 136px; }
  }
  @media (min-width: 1024px) {
    @container student-dashboard (min-width: 52rem) {
      .dash-header-actions .dash-auto-refresh { display:block; }
    }
  }
  .dash-rabbit-button {
    --dash-rabbit-eye: #fff;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .dark .dash-rabbit-button { --dash-rabbit-eye: #27272a; }
  .dash-rabbit-button.dash-rabbit-retry { --dash-rabbit-eye: #18181b; }
  .dark .dash-rabbit-button.dash-rabbit-retry { --dash-rabbit-eye: #e4e4e7; }
  .dash-loading-layout {
    display:flex; flex-direction:column; gap:.75rem; width:100%; min-width:0;
    min-height:0; overflow:hidden;
  }
  .dash-ghost-header { min-height:106px; }
  .dash-ghost-profile { flex:1 1 15rem; min-width:0; }
  .dash-loading-card {
    flex:1 1 auto; min-height:0;
    display:flex; align-items:center; justify-content:center; width:100%; min-width:0;
  }
  .dash-loading-track { --dash-load-eye:#fff; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:.9rem; text-align:center; }
  .dark .dash-loading-track { --dash-load-eye:#18181b; }
  .dash-ghost-shape { display:block; background:#e7e7ea; border-radius:9999px; animation:rfDashboardGhostPulse 1.65s ease-in-out infinite; }
  .dark .dash-ghost-shape { background:#343438; }
  @keyframes rfDashboardGhostPulse { 0%,100% { opacity:.65; } 50% { opacity:1; } }
  @media (prefers-reduced-motion:reduce) { .dash-ghost-shape { animation:none!important; } }
  @container student-dashboard (min-width:44rem) {
    .dash-loading-layout { gap:1rem; }
    .dash-ghost-header { min-height:124px; }
    .dash-loading-card { min-height:0; }
  }

  .student-dashboard .dash-detail-row { min-width:0; }
  .student-dashboard .dash-detail-row + .dash-detail-row { border-top:1px solid #f4f4f5; }
  .dark .student-dashboard .dash-detail-row + .dash-detail-row { border-top-color:#27272a; }
  .student-dashboard .dash-icon { border-radius: 9999px; }
  .student-dashboard svg { flex-shrink: 0; }
  .student-dashboard :is(button,a) { -webkit-tap-highlight-color: transparent; }
  .student-dashboard :is(button,a,input,select):focus:not(:focus-visible) { outline: none; box-shadow: none; }
  .student-dashboard :is(button, a, input:not(.dashboard-search-input), select):focus-visible {
    outline: 2px solid #71717a; outline-offset: -2px;
  }
  .student-dashboard .dashboard-search-input,
  .student-dashboard .dashboard-search-input:focus,
  .student-dashboard .dashboard-search-input:focus-visible,
  .student-dashboard .dashboard-search-input:active {
    border: 0 !important;
    outline: none !important;
    box-shadow: none !important;
    background: transparent !important;
  }
  .dash-grid-2 { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.75rem; }
  .dash-primary-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:.875rem; align-items:stretch; }
  .dash-recent-projects { container:dash-recent / inline-size; grid-column:1 / -1; }
  .dash-project-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:.875rem; align-items:stretch; }
  .dash-list-view { display:flex; flex-direction:column; gap:.65rem; min-width:0; }
  .student-dashboard .dash-list-row {
    display:grid; grid-template-columns:minmax(0,1fr); align-items:center; gap:.75rem;
    padding:.875rem; border-radius:var(--dash-card-radius); min-width:0;
    transition:background-color 180ms ease,border-color 180ms ease;
  }
  .dash-list-row .dash-list-main { display:flex; align-items:center; gap:.75rem; min-width:0; }
  .dash-list-row .dash-list-meta { display:flex; flex-direction:column; gap:.5rem; min-width:0; }
  .dash-list-row .dash-list-actions {
    display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between;
    gap:.5rem; min-width:0; padding-top:.625rem; border-top:1px solid #f4f4f5;
  }
  .dark .dash-list-row .dash-list-actions { border-top-color:#3f3f46; }
  .dash-list-row .dash-list-actions > button { min-width:0; flex:0 1 auto; }
  .dash-list-row .dash-list-main h3 { overflow-wrap:anywhere; }
  .dash-group-extra { min-width:0; }
  .dash-group-extra[data-open="true"] { margin-top:.75rem !important; }
  .dash-group-approval { display:flex; align-items:center; justify-content:space-between; gap:.4rem .65rem; flex-wrap:wrap; }
  .dash-group-approval > dt { flex:1 1 7rem; min-width:0; }
  .dash-group-approval > dd { max-width:100%; margin-left:auto; }
  .student-dashboard .dash-group-approvals { border-radius:22px; }
  .student-dashboard .dash-group-list-row { display:block; padding:.875rem; border-radius:var(--dash-card-radius); }
  .dash-group-list-core { display:grid; grid-template-columns:minmax(0,1fr); gap:.875rem; align-items:start; }
  .dash-group-list-title { display:flex; align-items:center; gap:.625rem; min-width:0; }
  .dash-group-list-title > :first-child { flex:1; min-width:0; }
  .dash-group-list-core .dash-detail-row { padding:.35rem 0; }
  .dash-group-list-core .dash-list-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); align-items:stretch; padding-top:.65rem; }
  .dash-group-list-core .dash-list-actions > :is(a,button,span) { min-width:0; width:100%; justify-content:center; text-align:center; padding-inline:.6rem; }
  .dash-group-list-core .dash-list-actions > :nth-child(3) { grid-column:1 / -1; }
  .dash-group-details-grid { display:grid; grid-template-columns:minmax(0,1fr); }
  .dash-group-details-grid .dash-detail-row { border-top:0; }
  .dark .student-dashboard .dash-group-details-grid .dash-detail-row + .dash-detail-row { border-top:0; }
  @container dash-groups (min-width:34rem) {
    .dash-group-details-grid { grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:1.25rem; }
  }
  @container dash-groups (min-width:42rem) {
    .dash-group-list-core { grid-template-columns:minmax(0,1fr) minmax(0,1fr); align-items:center; gap:.75rem 1.25rem; }
    .dash-group-list-core .dash-list-actions { border-top:0; padding-top:0; }
  }
  @container dash-groups (min-width:68rem) {
    .dash-group-list-core { grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) minmax(0,1.25fr) minmax(8rem,.55fr); gap:1rem; }
    .dash-group-list-core .dash-list-actions { grid-template-columns:minmax(0,1fr); }
  }
  .dash-overdue { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:.75rem; }
  .dash-workspace-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:.75rem; }
  .dash-workspace-filters { display:flex; flex-wrap:wrap; gap:.375rem; min-width:0; }
  .dash-workspace-filters > button { min-height:36px; padding-inline:.75rem; }
  @container student-dashboard (max-width: 36rem) {
    .dash-overdue { grid-template-columns:minmax(0,1fr); }
    .dash-overdue > a { margin-left:0; width:100%; justify-content:center; }
    .dash-recent-projects .dash-section-header > :first-child { flex:1 1 100%; }
    .dash-recent-projects .dash-section-header > :last-child { width:100%; }
    .dash-recent-projects .dash-view-tools { justify-content:space-between; flex-wrap:nowrap; }
    .dash-workspace-toolbar { flex-direction:column; align-items:stretch; }
    .dash-workspace-filters { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); }
    .dash-workspace-filters > button { width:100%; padding-inline:.25rem; }
    .dash-workspace-toolbar > div:last-child { width:100%; min-width:0; }
  }
  .dash-view-tools { display:flex; flex-wrap:wrap; justify-content:flex-end; align-items:center; gap:.5rem; max-width:100%; }
  @container dash-recent (min-width:58rem) {
    .student-dashboard .dash-project-list-row { grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) auto; gap:1rem; padding:1rem; }
    .dash-project-list-row .dash-list-actions { justify-content:flex-end; padding-top:0; border:0; flex-wrap:nowrap; }
  }
  @container dash-recent (min-width:34rem) and (max-width:57.99rem) {
    .student-dashboard .dash-project-list-row { grid-template-columns:minmax(0,1fr) minmax(0,1fr); }
    .dash-project-list-row .dash-list-actions { grid-column:1 / -1; }
  }
  .student-dashboard .dash-project-card { height:100%; min-width:0; border-radius:var(--dash-card-radius); }
  .dash-project-card .dash-project-title { line-height:1.4; overflow-wrap:anywhere; }
  .dash-project-footer { display:flex; flex-wrap:wrap; align-items:center; gap:.5rem; justify-content:space-between; }
  .dash-project-footer > button { flex:0 1 auto; min-width:0; }
  .dash-project-footer > a { flex:none; }
  .dash-project-card .dash-detail-row { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:.5rem; }
  .dash-project-card .dash-detail-row > span { min-width:0; overflow-wrap:anywhere; }
  @container dash-recent (min-width:36rem) {
    .dash-project-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .dash-project-card .dash-project-head { min-height:88px; }
    .student-dashboard .dash-project-card { border-radius:28px; }
    .dash-project-grid > :only-child { grid-column:1 / -1; }
  }
  @container dash-recent (min-width:36rem) and (max-width:53.99rem) {
    .dash-project-grid > :last-child:nth-child(odd):not(:only-child) { grid-column:1 / -1; width:calc((100% - .875rem) / 2); justify-self:center; }
  }
  @container dash-recent (min-width:54rem) {
    .dash-project-grid:has(> :nth-child(3)) { grid-template-columns:repeat(3,minmax(0,1fr)); }
    .dash-project-grid:has(> :nth-child(3)) > :last-child:nth-child(3n + 1) { grid-column:auto; }
  }
  @container student-dashboard (min-width:48rem) {
    .dash-primary-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .dash-grid-2 { grid-template-columns:repeat(2,minmax(0,1fr)); }
  }
  .dashboard-stats { display:block; }
  .dash-desktop-grid { display:none; }
  @media (min-width: 1024px) {
    .dashboard-stats { display:block; }
    .dash-desktop-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:0.875rem; }
  }
  @container student-dashboard (min-width: 48rem) {
    .dash-desktop-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  }
  @container student-dashboard (min-width: 48rem) and (max-width: 74.99rem) {
    .dash-tools-grid > :last-child { grid-column:1 / -1; }
    .dash-tool-stack { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; align-items:start; }
    .dash-tool-stack > * + * { margin-top:0 !important; }
  }
  @container student-dashboard (min-width: 75rem) {
    .dash-desktop-grid.dash-tools-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
  }
  .dashboard-stat-scroll { overflow-x:auto; scrollbar-width:none; overscroll-behavior-inline:contain; }
  .dashboard-stat-scroll::-webkit-scrollbar { display:none; }
  .dashboard-stat-track { display:grid; grid-template-columns:repeat(4,minmax(160px,1fr)); inline-size:100%; min-inline-size:640px; }
  .dashboard-stat-track > * + * { border-inline-start:1px solid #e4e4e7; }
  .dark .dashboard-stat-track > * + * { border-inline-start-color:#3f3f46; }
  @container student-dashboard (max-width: 47.99rem) {
    .student-dashboard .dashboard-stats { border-radius: 24px; padding: 0; }
    .dashboard-stat-scroll { overflow: visible; }
    .dashboard-stat-track { grid-template-columns: repeat(2,minmax(0,1fr)); min-inline-size: 0; inline-size: 100%; }
    .dashboard-stat-track .dash-metric-cell { padding: 0; }
    .dashboard-stat-track > :nth-child(odd) { border-inline-start: 0; }
    .dashboard-stat-track > :nth-child(n+3) { border-top: 1px solid #e4e4e7; }
    .dark .dashboard-stat-track > :nth-child(n+3) { border-top-color: #3f3f46; }
    .dashboard-stat-track .dash-metric { gap: 0.45rem; padding: 0.65rem 0.75rem; min-height: 48px; }
    .dashboard-stat-track .dash-metric > span { font-size: 0.75rem; }
    .dashboard-stat-track .dash-metric > span:first-of-type { white-space: normal; min-width: 0; line-height: 1.2; overflow-wrap: anywhere; }
  }
  @container student-dashboard (min-width: 48rem) {
    .dashboard-stat-track { grid-template-columns:repeat(4,minmax(0,1fr)); min-inline-size:0; }
  }
  .student-dashboard .dashboard-stats .dash-metric,
  .student-dashboard .dashboard-stats .dash-metric:is(:hover, :active, :focus, :visited),
  .student-dashboard .dashboard-stats .dash-metric-cell,
  .student-dashboard .dashboard-stats .dash-metric-cell:is(:hover, :active, :focus-within) {
    background: transparent !important;
    box-shadow: none !important;
    filter: none !important;
    transform: none !important;
    opacity: 1 !important;
    -webkit-tap-highlight-color: transparent;
  }
  .student-dashboard .dashboard-stats .dash-metric {
    transition: none !important;
    text-decoration: none;
    cursor: pointer;
  }
  .student-dashboard .dashboard-stats .dash-metric:focus:not(:focus-visible),
  .student-dashboard .dashboard-stats .dashboard-stat-scroll:focus:not(:focus-visible) {
    outline: none !important;
    box-shadow: none !important;
  }
  .student-dashboard .dashboard-stats .dash-metric:focus-visible {
    outline: 2px solid #a1a1aa;
    outline-offset: -2px;
  }
  .dashboard-insights {
    display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0;
    border-top:1px solid #e4e4e7;
  }
  .student-dashboard .insight-cell {
    min-width:0; border-bottom:1px solid #e4e4e7; border-radius:0;
    background:transparent;
  }
  .dark .student-dashboard :is(.dashboard-insights,.insight-cell) { border-color:#3f3f46; }
  .student-dashboard .insight-content { display:block; height:100%; border-radius:var(--dash-inner-radius); padding:1rem; }
  .student-dashboard .insight-link:focus-visible { outline-offset:-2px; }
  @container student-dashboard (min-width: 48rem) { .dashboard-insights { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  @container student-dashboard (min-width: 65rem) { .dashboard-insights { grid-template-columns:repeat(4,minmax(0,1fr)); } }
  @container student-dashboard (min-width: 80rem) { .dashboard-insights { grid-template-columns:repeat(5,minmax(0,1fr)); } }
  .dash-module-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:.875rem; align-items:start; }
  .dash-group-preview { container:dash-groups / inline-size; grid-column:1 / -1; }
  .dash-group-preview-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:.875rem; align-items:stretch; }
  .student-dashboard .dash-preview-card { display:flex; flex-direction:column; height:100%; min-width:0; }
  .student-dashboard .dash-group-card { min-height:226px; border-radius:var(--dash-card-radius); overflow:hidden; }
  .dash-group-card .dash-group-head { min-height:92px; }
  .dash-group-card .dash-group-head h3 { overflow-wrap:anywhere; }
  .dash-group-card .dash-group-head > :first-child { flex:1 1 8rem; }
  .dash-group-card .dash-group-head > :last-child { flex:0 0 auto; }
  .dash-group-card .dash-group-body .dash-detail-row { padding:.5rem 0; }
  .dash-group-card .dash-group-body .dash-detail-row > :last-child { overflow-wrap:anywhere; }
  .dash-group-card .dash-group-approvals { min-height:0; }
  .dash-group-footer { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.5rem; }
  .dash-group-footer > :is(button,a,span) { min-width:0; width:100%; justify-content:center; text-align:center; padding-inline:.5rem; }
  .dash-group-footer > :nth-child(3) { grid-column:1 / -1; }
  @container dash-groups (min-width:42rem) {
    .dash-group-card .dash-group-head { min-height:100px; }
    .dash-group-card .dash-group-approvals { min-height:88px; }
  }
  .student-dashboard .dash-inbox-card { border-radius:var(--dash-inner-radius); padding:1rem; }
  .dash-inbox-card .dash-detail-row { padding:.65rem 0; }
  .dash-inbox-card .dash-detail-row > :last-child { font-variant-numeric:tabular-nums; min-width:2rem; text-align:right; }
  .dash-inbox-head { padding-bottom:.5rem; margin-bottom:.125rem; }
  .dash-group-card .dash-group-meta { display:grid; grid-template-columns:auto minmax(0,1fr) minmax(0,1fr); align-items:center; gap:.5rem; font-size:.8125rem; }
  .dash-group-card .dash-group-meta > span { min-width:0; overflow-wrap:anywhere; }
  .dash-group-body { flex:1; }
  .student-dashboard .dash-preview-meta { display:flex; min-width:0; align-items:flex-start; gap:0.5rem; font-size:0.75rem; line-height:1.25rem; }
  @container dash-groups (min-width:42rem) {
    .dash-group-preview-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .dash-group-preview-grid > :only-child { grid-column:1 / -1; }
    .student-dashboard .dash-group-card { min-height:246px; border-radius:var(--dash-card-radius); }
  }
  @container dash-groups (min-width:42rem) and (max-width:67.99rem) {
    .dash-group-preview-grid > :last-child:nth-child(odd):not(:only-child) { grid-column:1 / -1; width:calc((100% - .875rem) / 2); justify-self:center; }
  }
  @container dash-groups (min-width:68rem) {
    .dash-group-preview-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
    .dash-group-preview-grid:has(> :nth-child(2):last-child) { grid-template-columns:repeat(2,minmax(0,1fr)); }
    .dash-group-preview-grid > :only-child { grid-column:1 / -1; }
    .dash-group-preview-grid:has(> :nth-child(4)) > :last-child:nth-child(3n + 1) { grid-column:auto; }
  }
  @container student-dashboard (min-width:44rem) {
    .dash-module-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
  }
  .dash-status-grid { display:none; }
  @media (min-width:1024px) { .dash-status-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:0.875rem; } }
  @container student-dashboard (min-width:44rem) { .dash-status-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  .dash-status-grid > :last-child { grid-column:1 / -1; }
  .dash-calendar-days { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); }
  .student-dashboard .dash-calendar-day {
    width: 100%; max-width: 3rem; aspect-ratio: 1; height:auto;
    min-height:0; justify-self:center; border-radius:9999px;
  }
  .student-dashboard .dash-week-day { border-radius:9999px; }
  .dash-analytics :is(.dash-desktop-grid,.dash-status-grid) { display:grid; }
  .dash-disclosure {
    display:grid; grid-template-rows:0fr; opacity:0;
    margin-top:0 !important;
    transition:grid-template-rows 340ms ${EASE}, opacity 240ms ease, margin-top 340ms ${EASE};
  }
  .dash-disclosure[data-open="true"] { grid-template-rows:1fr; opacity:1; margin-top:.75rem !important; }
  .dash-disclosure-inner { min-height:0; min-width:0; overflow:hidden; }
  .dash-disclosure[data-open="false"] { pointer-events:none; visibility:hidden; transition-property:grid-template-rows,opacity,margin-top,visibility; transition-duration:340ms,240ms,340ms,0s; transition-delay:0s,0s,0s,340ms; }
  .dash-chevron { transition:transform 300ms ${EASE}; }
  .dash-menu-motion { opacity:0; visibility:hidden; transform:translateY(-5px) scale(.97); transform-origin:top right; pointer-events:none; transition:opacity 180ms ease,transform 220ms ${EASE},visibility 0s 220ms; }
  .dash-menu-motion[data-open="true"] { opacity:1; visibility:visible; transform:translateY(0) scale(1); pointer-events:auto; transition-delay:0s; }
  .dash-size-motion { min-width:0; }
  .dash-ideas-panel { container:dash-ideas / inline-size; }
  .student-dashboard .dash-idea-total { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:.5rem .75rem; align-items:center; border-radius:22px; }
  .student-dashboard .dash-idea-counts { display:flex; flex-wrap:wrap; gap:.375rem; min-width:0; grid-column:1 / -1; }
  .student-dashboard .dash-idea-number { grid-column:2; grid-row:1; }
  .student-dashboard .dash-idea-card { border-radius:var(--dash-card-radius); overflow:hidden; }
  .dash-idea-card a:focus-visible { outline-offset:-3px; border-radius:var(--dash-card-radius); }
  @container dash-ideas (min-width:30rem) {
    .student-dashboard .dash-idea-total { grid-template-columns:auto minmax(0,1fr) auto; border-radius:28px; }
    .student-dashboard .dash-idea-counts { grid-column:2; grid-row:1; }
    .student-dashboard .dash-idea-number { grid-column:3; grid-row:1; }
    .student-dashboard .dash-idea-card { border-radius:var(--dash-card-radius); }
  }

  /* Projects-style results: no nested outer card, distinct white surfaces. */
  .student-dashboard :is(.dash-recent-projects,.dash-group-preview) {
    background:transparent; border:0; overflow:visible;
  }
  .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header {
    border:0; padding:.25rem .25rem .75rem; align-items:center;
  }
  .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-body { padding:0; }
  .student-dashboard :is(.dash-project-card,.dash-group-card,.dash-list-row) {
    border-color:#e4e4e7; box-shadow:none;
    transition:none;
  }
  .dark .student-dashboard :is(.dash-project-card,.dash-group-card,.dash-list-row) { border-color:#3f3f46; }
  .student-dashboard .dash-project-card .dash-project-head,
  .student-dashboard .dash-group-card .dash-group-head { min-height:0; }
  .student-dashboard .dash-project-card .dash-detail-row { padding:.4rem 0; }
  .student-dashboard .dash-group-card { min-height:0; }
  .student-dashboard .dash-group-card .dash-group-approvals { min-height:0; }
  .student-dashboard .dash-section-header > :first-child { flex:1 1 10rem; }
  .student-dashboard .dash-section-header > :last-child { min-width:0; }
  .student-dashboard .dash-group-list-core .dash-list-actions { display:flex; flex-wrap:wrap; }
  .student-dashboard .dash-group-list-core .dash-list-actions > :is(a,button,span) { flex:1 1 auto; width:auto; }
  .student-dashboard .dash-group-footer > :is(button,a,span) { min-height:40px; }
  .student-dashboard .dash-list-view { gap:.75rem; }
  .student-dashboard .dash-loading-layout { min-height:clamp(260px,55dvh,560px); overflow:visible; }
  .student-dashboard .dash-loading-card { min-height:180px; }
  .student-dashboard .dash-idea-card { border-radius:var(--dash-inner-radius); }
  .student-dashboard .dash-inbox-card { padding:.875rem; }
  .student-dashboard .dash-list-main h3 { font-weight:700; font-size:.875rem; }
  .student-dashboard .dash-list-row .dash-list-actions { padding-top:.5rem; }
  .student-dashboard .dash-view-tools { gap:.4rem; }
  .student-dashboard .dash-project-grid > :only-child,
  .student-dashboard .dash-group-preview-grid > :only-child { grid-column:auto; }
  .student-dashboard .dash-project-grid > :last-child:nth-child(odd):not(:only-child),
  .student-dashboard .dash-group-preview-grid > :last-child:nth-child(odd):not(:only-child) { width:auto; justify-self:stretch; }
  @container dash-recent (min-width:36rem) {
    .student-dashboard .dash-project-grid > :last-child:nth-child(odd):not(:only-child) { grid-column:auto; }
  }
  @container dash-groups (min-width:42rem) {
    .student-dashboard .dash-group-preview-grid > :last-child:nth-child(odd):not(:only-child) { grid-column:auto; }
  }
  @container dash-recent (min-width:58rem) {
    .student-dashboard .dash-project-list-row { grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto; padding:.875rem 1rem; gap:.875rem; }
    .student-dashboard .dash-project-list-row .dash-list-actions { padding:0; }
  }
  @container student-dashboard (max-width:36rem) {
    .student-dashboard { --dash-card-radius:24px; --dash-inner-radius:18px; }
    .student-dashboard .dash-header-actions { gap:.4rem; }
    .student-dashboard .dash-header-actions > :is(a,button) { min-height:40px; }
    .student-dashboard .dash-section-header { gap:.625rem; padding:.75rem; }
    .student-dashboard .dash-section-body { padding:.75rem; }
    .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header { padding:.25rem .125rem .65rem; }
    .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-body { padding:0; }
    .student-dashboard :is(.dash-recent-projects,.dash-group-preview) .dash-section-header > :last-child { width:100%; }
    .student-dashboard .dash-view-tools { justify-content:flex-end; flex-wrap:wrap; }
    .student-dashboard .dash-list-row { padding:.75rem; gap:.5rem; }
    .student-dashboard .dash-list-row .dash-list-main { gap:.625rem; }
    .student-dashboard .dash-list-row .dash-list-meta { gap:.4rem; }
    .student-dashboard .dash-list-row .dash-list-actions { gap:.4rem; }
    .student-dashboard .dash-project-card .dash-project-head { padding:.75rem; }
    .student-dashboard .dash-workspace-toolbar { gap:.6rem; }
    .student-dashboard .dash-workspace-toolbar > div:last-child { order:-1; }
    .student-dashboard .dash-workspace-filters > button { min-height:36px; }
    .student-dashboard .dash-group-list-core { gap:.5rem; }
    .student-dashboard .dash-grid-2,.student-dashboard .dash-primary-grid,.student-dashboard .dash-module-grid { gap:.75rem; }
    .student-dashboard .dashboard-stat-track .dash-metric { padding:.65rem .5rem; gap:.4rem; }
  }


  /* Compact, one-row workspace controls — same layout at phone and desktop widths. */
  .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header {
    display:flex; flex-wrap:nowrap; align-items:center; gap:.5rem; padding:.25rem .125rem .625rem;
  }
  .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header > :first-child {
    flex:1 1 auto; min-width:0; gap:.55rem;
  }
  .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header > :last-child {
    flex:0 0 auto; width:auto; max-width:max-content;
  }
  .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header h2 { line-height:1.25; }
  .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header p { line-height:1.25; }
  .student-dashboard .dash-section-link { white-space:nowrap; min-height:36px; }
  .student-dashboard .dash-workspace-controls {
    position:relative; grid-template-columns:minmax(0,1fr) auto auto; align-items:center; gap:.375rem; overflow:visible;
  }
  .student-dashboard .dash-workspace-search { min-height:38px; }
  .student-dashboard .dash-workspace-search input { min-height:36px; }
  .student-dashboard .dash-filter-trigger { min-height:38px; white-space:nowrap; }
  .student-dashboard .dash-workspace-filter { min-width:0; }
  .student-dashboard .dash-workspace-filter-menu {
    position:absolute; z-index:40; inset-inline-end:0; top:calc(100% + 6px); width:min(252px,100%);
    max-height:min(360px,65vh); overflow-y:auto; overscroll-behavior:contain;
  }
  .student-dashboard .dash-layout-switch { min-height:38px; }
  .student-dashboard .dash-view-tools { flex-wrap:nowrap; gap:.25rem; }
  @container student-dashboard (max-width:36rem) {
    .student-dashboard .dash-workspace-controls { gap:.3rem; }
    .student-dashboard .dash-workspace-search { padding-inline:.625rem; gap:.4rem; }
    .student-dashboard .dash-workspace-search input { font-size:16px; }
    .student-dashboard .dash-filter-trigger { width:38px; padding:0; }
    .student-dashboard :is(.dash-filter-label,.dash-filter-chevron) { display:none; }
    .student-dashboard .dash-layout-option { width:33px; }
    .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header .dash-icon { width:32px; height:32px; }
    .student-dashboard :is(.dash-recent-projects,.dash-group-preview) > .dash-section-header h2 { font-size:.9375rem; }
    .student-dashboard .dash-group-preview > .dash-section-header .dash-section-link { padding-inline:.25rem; }
  }

  @media(max-width:639px){ .dash-group-preview .groups-row-actions .groups-submission-buttons {display:flex;flex-wrap:nowrap;gap:8px;} .dash-group-preview .groups-row-actions .groups-submission-buttons > * {min-width:0;flex:1 1 auto;white-space:normal; height:auto;min-height:40px;padding:8px 10px;} .dash-group-preview .groups-row-actions .groups-submission-buttons > span {flex:0 1 auto;} }
  .groups-list { display:flex; flex-direction:column; gap:12px; }
  .groups-row-actions { min-width: 0; max-width:100%; }
  .groups-row-actions .groups-submission-buttons { display:flex; flex-wrap:wrap; }
  .groups-row-actions .groups-submission-buttons > * { width:auto; }
  .groups-row-actions > a { width:auto; }
  @media(max-width:639px){ .groups-row-actions { width:100%; } .groups-row-actions > a { width:100%; } }
  .groups-list-row { display:grid; gap:12px; padding:14px 18px; align-items:center; }
  .groups-list-actions { min-width:0; }
  @container dash-groups (min-width: 60rem) { .groups-list-row { grid-template-columns:minmax(180px,1fr) minmax(280px,1.7fr) minmax(150px,auto); } }
  .groups-list-row, .groups-detail-card { animation: groupsReveal 380ms ease both; }
  @keyframes groupsReveal { from {opacity:0; transform:translateY(5px)} to {opacity:1;transform:translateY(0)} }
  .groups-summary {display:grid;grid-template-rows:0fr;opacity:0;visibility:hidden;transition:grid-template-rows 380ms ease,opacity 300ms,visibility 380ms;}
  .groups-summary[data-open="true"] {grid-template-rows:1fr;opacity:1;visibility:visible;}
  .groups-summary > div {overflow:hidden;min-height:0;}
  .groups-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }
  @container dash-groups (min-width: 38rem) {
    .groups-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container dash-groups (min-width: 60rem) {
    .groups-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }


  .groups-detail-card { container: group-card / inline-size; }
  .groups-card-header { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; }
  .groups-card-header > :first-child { flex: 1 1 145px; }
  .groups-card-header > :last-child { margin-inline-start: auto; }
  .groups-approval-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); align-items: center; gap: 12px; }
  .groups-approval-row > dd { display: flex; justify-content: flex-end; margin: 0; }
  @container group-card (max-width: 17rem) {
    .groups-approval-row { grid-template-columns: minmax(0, 1fr); gap: 7px; }
    .groups-approval-row > dd { justify-content: flex-start; }
  }
  .groups-submission-buttons { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }
  @container group-card (min-width: 22rem) {
    .groups-submission-buttons { grid-template-columns: repeat(2,minmax(0, 1fr)); }
  }
  @container group-card (max-width: 22rem) {
    .groups-card-header { flex-wrap: nowrap; align-items: flex-start; gap: 8px; }
    .groups-card-header > :first-child { flex: 1 1 0; }
    .groups-card-header > :last-child { flex: 0 1 auto; max-inline-size: 42%; }
  }

  /* Same reference geometry, scoped to dashboard group results. */
  .student-dashboard .dash-group-preview .groups-card { border-radius:28px; min-width:0; }
  @media (min-width:640px) { .student-dashboard .dash-group-preview .groups-card { border-radius:34px; } }
  .student-dashboard .dash-group-preview .groups-grid { align-items:stretch; }
  @container dash-groups (max-width:59.99rem) {
    .student-dashboard .groups-reference-list-item { flex-direction:column; align-items:stretch; }
    .student-dashboard .groups-reference-list-content { flex-direction:column; align-items:stretch; }
    .student-dashboard .groups-reference-list-item .groups-row-actions { border-top:1px solid #f4f4f5; padding-top:.5rem; }
    .dark .student-dashboard .groups-reference-list-item .groups-row-actions { border-top-color:#27272a; }
  }
  @container dash-groups (max-width:24rem) {
    .student-dashboard .groups-row-actions .groups-submission-buttons { flex-wrap:wrap; }
    .student-dashboard .groups-row-actions .groups-submission-buttons > * { white-space:normal; }
  }


  /* Exact project page card/list spacing, scoped to the dashboard workspace. */
  .student-dashboard .dash-reference-project-card { border-radius:28px; min-inline-size:0; }
  @media (min-width:640px) { .student-dashboard .dash-reference-project-card { border-radius:34px; } }
  .dash-reference-project-list { display:flex; flex-direction:column; gap:12px; }
  .dash-reference-project-grid { display:grid; grid-template-columns:minmax(0,1fr); gap:1rem; align-items:stretch; }
  @container dash-recent (min-width:38rem) { .dash-reference-project-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @container dash-recent (min-width:60rem) { .dash-reference-project-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
  @container dash-recent (min-width:56rem) {
    .student-dashboard .dash-reference-project-row { flex-direction:row; align-items:center; }
    .student-dashboard .dash-reference-project-meta { flex:0 1 auto; justify-content:flex-end; }
  }
  @container dash-recent (max-width:55.99rem) {
    .student-dashboard .dash-reference-project-actions { width:100%; border-top:1px solid #f4f4f5; padding-top:.5rem; }
    .dark .student-dashboard .dash-reference-project-actions { border-top-color:#3f3f46; }
  }
  .student-dashboard .dash-reference-project-footer > :last-child,
  .student-dashboard .dash-reference-project-actions > :last-child { margin-inline-start:auto; }
  @container dash-recent (max-width:20rem) {
    .student-dashboard .dash-reference-project-footer { padding-inline:.75rem; }
    .student-dashboard .dash-reference-project-actions > button { max-width:calc(100% - 76px); }
  }


  /* All dashboard modules share the Projects/Groups flat surface system. */
  .student-dashboard .dash-primary-grid, .student-dashboard .dash-module-grid { align-items:start; gap:1rem; }
  .student-dashboard .dash-flat-module { container:dash-module / inline-size; background:transparent; border:0; box-shadow:none; overflow:visible; align-self:start; }
  .student-dashboard .dash-flat-module > .dash-section-header { background:transparent; border:0; padding:.25rem .125rem .625rem; align-items:center; flex-wrap:nowrap; gap:.5rem; }
  .student-dashboard .dash-flat-module > .dash-section-header > :first-child { flex:1 1 auto; min-width:0; gap:.55rem; }
  .student-dashboard .dash-flat-module > .dash-section-header > :last-child:not(:first-child) { flex:0 0 auto; max-width:max-content; }
  .student-dashboard .dash-flat-module > .dash-section-header h2 { line-height:1.25; }
  .student-dashboard .dash-flat-module > .dash-section-header p { line-height:1.3; }
  .student-dashboard .dash-flat-module > .dash-section-body { padding:0; }
  .student-dashboard .dash-module-actions { display:flex; align-items:center; gap:.25rem; flex-shrink:0; }
  .student-dashboard .dash-module-surface,
  .student-dashboard .dash-flat-module :is(.dash-inner-card,.dash-preview-card) { border:0; border-radius:28px; box-shadow:none; background:#fff; min-width:0; }
  .dark .student-dashboard .dash-flat-module :is(.dash-inner-card,.dash-preview-card),
  .dark .student-dashboard .dash-module-surface { background:#18181b; }
  .student-dashboard .dash-flat-module .dash-module-surface { min-height:0; }
  .student-dashboard .dash-module-list { display:flex; flex-direction:column; gap:12px; min-width:0; }
  .student-dashboard .dash-module-cards { display:grid; grid-template-columns:minmax(0,1fr); gap:1rem; align-items:stretch; }
  .student-dashboard .dash-module-cards > * { min-width:0; }
  .student-dashboard .dash-flat-module .dash-idea-total { border-radius:28px; }
  .student-dashboard .dash-flat-module .dash-inbox-card { padding:1rem; }
  .student-dashboard .dash-flat-module .dash-inbox-head { padding-bottom:.75rem; margin-bottom:.125rem; border-bottom:1px solid #f4f4f5; }
  .dark .student-dashboard .dash-flat-module .dash-inbox-head { border-bottom-color:#3f3f46; }
  .student-dashboard .dash-flat-module .dash-task-filters > button { min-width:0; padding-inline:.25rem; min-height:36px; white-space:nowrap; }
  .student-dashboard .dash-analytics :is(.dash-desktop-grid,.dash-status-grid) { align-items:start; gap:1rem; }
  .student-dashboard .dash-analytics :is(.dash-panel,.dash-desktop-grid > article) { border:0; box-shadow:none; }
  .student-dashboard .dashboard-insights { border:0; gap:.75rem; }
  .student-dashboard .dashboard-insights .insight-cell { border:0; border-radius:24px; background:#fff; }
  .dark .student-dashboard .dashboard-insights .insight-cell { background:#18181b; }
  .student-dashboard .dashboard-insights .insight-content { border-radius:inherit; }
  @media (min-width:640px) {
    .student-dashboard .dash-module-surface,.student-dashboard .dash-flat-module :is(.dash-inner-card,.dash-preview-card) { border-radius:34px; }
  }
  @container dash-module (min-width:30rem) {
    .student-dashboard .dash-flat-module .dash-idea-total { grid-template-columns:auto minmax(0,1fr) auto; }
    .student-dashboard .dash-flat-module .dash-idea-counts { grid-column:2; grid-row:1; }
    .student-dashboard .dash-flat-module .dash-idea-number { grid-column:3; grid-row:1; }
  }
  @container dash-module (min-width:34rem) { .student-dashboard .dash-module-cards { grid-template-columns:repeat(2,minmax(0,1fr)); } }
  @container dash-module (max-width:28rem) {
    .student-dashboard .dash-flat-module > .dash-section-header h2 { font-size:.9375rem; }
    .student-dashboard .dash-flat-module > .dash-section-header .dash-icon { width:32px; height:32px; }
    .student-dashboard .dash-module-actions .dash-layout-option { width:31px; }
    .student-dashboard .dash-module-actions .dash-section-link { padding-inline:.25rem; }
    .student-dashboard .dash-task-list-row { gap:.5rem; }
  }
  @container dash-module (max-width:19rem) {
    .student-dashboard .dash-flat-module > .dash-section-header { flex-wrap:wrap; }
    .student-dashboard .dash-flat-module > .dash-section-header > :last-child:not(:first-child) { margin-inline-start:auto; }
  }
  @container student-dashboard (min-width:68rem) {
    .student-dashboard .dash-status-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
    .student-dashboard .dash-status-grid > :last-child { grid-column:auto; }
  }

  @media (prefers-reduced-motion: reduce) {
    .student-dashboard * { animation-duration:0.01ms !important; transition-duration:0.01ms !important; transition-delay:0ms !important; }
  }
`;

/* -------------------------------------------------------
   ResearchFlow Projects — shared visual tokens
------------------------------------------------------- */

const card =
  'dash-card min-w-0 rounded-[28px] border border-zinc-200 bg-white shadow-none dark:border-zinc-700/60 dark:bg-zinc-900';

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'dash-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-200';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full border-0 px-4 text-sm font-semibold leading-5 shadow-none transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'bg-zinc-900 text-white hover:bg-zinc-800 active:bg-zinc-950 dark:bg-zinc-200 dark:text-zinc-950 dark:hover:bg-zinc-300',
);

const secondaryButton = cn(
  buttonBase,
  'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/70 active:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700',
);

const pillButton = (selected) =>
  cn(
    buttonBase,
    'min-h-9 min-w-0 whitespace-nowrap px-3 text-xs sm:min-h-10 sm:px-3.5 sm:text-sm',
    selected
      ? 'bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-white'
      : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  );

// Neutral utility actions; blue is reserved for explicit Open and Copy actions.
const actionBase =
  'inline-flex min-h-9 min-w-0 max-w-full items-center justify-center gap-1.5 rounded-full border-0 px-3.5 text-xs font-semibold transition-colors';
const linkAction = cn(actionBase,
  'bg-zinc-100 text-zinc-700 hover:bg-zinc-200/70 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700');
const openAction = cn(actionBase,
  'bg-sky-50 text-sky-700 hover:bg-sky-100/80 dark:bg-sky-500/10 dark:text-sky-300 dark:hover:bg-sky-500/15');

const dashTones = {
  yellow: 'text-yellow-700 dark:text-yellow-300',
  orange: 'text-orange-600 dark:text-orange-400',
  red: 'text-rose-600 dark:text-rose-400',
  sky: 'text-sky-700 dark:text-sky-300',
  emerald: 'text-emerald-700 dark:text-emerald-300',
  amber: 'text-amber-700 dark:text-amber-300',
  violet: 'text-violet-700 dark:text-violet-300',
  rose: 'text-rose-700 dark:text-rose-300',
  neutral: 'text-zinc-500 dark:text-zinc-400',
};
const iconSurfaces = {
  yellow: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-300',
  orange: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  red: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  violet: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
};
const iconColors = new Map([
  [FolderKanban, 'violet'], [FolderOpen, 'violet'], [ClipboardList, 'sky'],
  [CalendarDays, 'sky'], [Clock, 'amber'], [TimerIcon, 'violet'], [Flag, 'amber'],
  [CheckCircle2, 'emerald'], [Bell, 'amber'], [Users, 'emerald'], [UserRound, 'violet'],
  [BookOpen, 'violet'], [TrendingUp, 'emerald'], [Activity, 'sky'],
  [AlertCircle, 'rose'], [FileText, 'sky'], [GraduationCap, 'emerald'],
  [Lightbulb, 'amber'], [Mail, 'sky'], [Layers, 'violet'],
]);
function toneFor(Icon) { return dashTones[iconColors.get(Icon) || 'neutral']; }
function surfaceFor(Icon) { return iconSurfaces[iconColors.get(Icon) || 'neutral']; }
function CopyGlyph({ size = 13 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z"/></svg>;
}

/* -------------------------------------------------------
   Helpers
------------------------------------------------------- */

function getInitials(name) {
  return String(name || 'Student').trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '').join('');
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getArray(data, keys = []) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const key of keys) if (Array.isArray(data[key])) return data[key];
  if (data.data && typeof data.data === 'object') {
    if (Array.isArray(data.data)) return data.data;
    for (const key of keys) if (Array.isArray(data.data[key])) return data.data[key];
  }
  return [];
}

function normalizeStatus(status, fallback = 'pending') {
  return String(status || fallback).trim().toLowerCase().replaceAll('_', ' ').replaceAll('-', ' ');
}

function getProjectTitle(project) {
  return project?.title || project?.name || project?.project_title || 'Untitled project';
}
function getProjectCode(project) {
  return project?.project_code || project?.code || project?.workspace_code || project?.reference_code || '';
}
function getProjectCategory(project) {
  const raw = project?.category?.name || project?.project_type || (typeof project?.category === 'string' ? project.category : '') || project?.type || 'Major';
  return String(raw).trim() || 'Major';
}
function getProjectUpdatedDate(project) {
  return project?.updated_at || project?.last_updated || project?.created_at || null;
}
function getProjectStatus(project) {
  const raw = normalizeStatus(project?.status || project?.project_status, 'draft').replace(/\s+/g, ' ');
  const aliases = {
    accept: 'approved', accepted: 'approved', 'final approved': 'approved', 'approved final': 'approved', 'accepted final': 'approved',
    submit: 'submitted', submission: 'submitted', 'project submitted': 'submitted',
    reject: 'rejected', declined: 'rejected', denied: 'rejected',
    review: 'under review', 'in review': 'under review', reviewing: 'under review',
    'change requested': 'changes requested', changes: 'changes requested', rework: 'changes requested',
    private: 'personal', finalized: 'personal', finalize: 'personal', 'private final': 'personal',
    team: 'team project', 'team only': 'team project', 'team finalized': 'team project',
  };
  const status = aliases[raw] || raw;
  const ownership = normalizeStatus(project?.ownership_mode, '');
  const visibility = normalizeStatus(project?.visibility, '');
  if (status === 'personal' && !['solo', 'personal'].includes(ownership) &&
      (ownership === 'team' || ['team', 'team only'].includes(visibility))) return 'team project';
  return status;
}
function isPersonalProject(project) {
  const ownership = normalizeStatus(project?.ownership_mode, '');
  if (['solo', 'personal'].includes(ownership)) return true;
  if (ownership === 'team') return false;
  const status = getProjectStatus(project);
  if (status === 'team project') return false;
  return status === 'personal' || normalizeStatus(project?.visibility, '') === 'private';
}
function isTeamProject(project) {
  const ownership = normalizeStatus(project?.ownership_mode, '');
  if (['solo', 'personal'].includes(ownership)) return false;
  if (ownership === 'team') return true;
  return getProjectStatus(project) === 'team project' ||
    (!isPersonalProject(project) && ['team', 'team only'].includes(normalizeStatus(project?.visibility, '')));
}
function projectStatusMeta(status) {
  const statuses = {
    draft: ['neutral', FileText, 'Draft'],
    personal: ['violet', UserRound, 'Personal project'],
    'team project': ['yellow', Users, 'Team project'],
    'awaiting members': ['orange', Clock, 'Awaiting members'],
    submitted: ['sky', FileText, 'Submitted'],
    'under review': ['sky', Activity, 'Under review'],
    'changes requested': ['orange', AlertCircle, 'Changes requested'],
    approved: ['emerald', CheckCircle2, 'Approved'],
    rejected: ['red', AlertCircle, 'Rejected'],
    archived: ['neutral', FileText, 'Archived'],
    pending: ['amber', Clock, 'Pending'],
    'awaiting approval': ['amber', Clock, 'Awaiting approval'],
    'in progress': ['sky', Activity, 'In progress'],
    completed: ['emerald', CheckCircle2, 'Completed'],
    blocked: ['rose', AlertCircle, 'Blocked'],
    cancelled: ['rose', AlertCircle, 'Cancelled'],
    expired: ['rose', ExpiredWarning, 'Expired'],
  };
  return statuses[status] || ['neutral', FileText, status];
}
function getTaskStatus(task) {
  return normalizeStatus(task?.status || task?.state, 'pending');
}
function getTaskTitle(task) {
  return task?.title || task?.name || task?.description || 'Project task';
}
function getTaskDeadline(task) {
  return task?.due_date || task?.deadline || task?.submission_deadline || task?.next_deadline || null;
}
function getProjectDeadline(project) {
  return project?.submission_deadline || project?.deadline || project?.due_date || project?.next_deadline || null;
}
function getProgress(project) {
  const raw = project?.progress ?? project?.progress_percentage ?? project?.completion_percentage ?? 0;
  const value = Number(raw);
  if (!Number.isFinite(value)) return 0;
  return Math.round(Math.min(100, Math.max(0, value)));
}
function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
function dayKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function toDate(value) {
  if (!value) return null;
  const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}
function daysFromToday(deadline) {
  const date = toDate(deadline);
  if (!date) return null;
  return Math.round((startOfDay(date).getTime() - startOfDay(new Date()).getTime()) / 86400000);
}
function isOverdueDeadline(deadline) {
  const d = daysFromToday(deadline);
  return d !== null && d < 0;
}
function getDeadlineLabel(deadline) {
  const diff = daysFromToday(deadline);
  if (diff === null) return null;
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  return `${diff}d left`;
}
function isCompletedStatus(status) {
  return ['completed', 'complete', 'approved', 'accepted', 'done'].includes(normalizeStatus(status));
}
function isInactiveProject(status) {
  return isCompletedStatus(status) || ['archived', 'rejected', 'cancelled'].includes(normalizeStatus(status));
}
function isUnreadNotification(notification) {
  if (typeof notification?.is_read === 'boolean') return !notification.is_read;
  if (typeof notification?.read === 'boolean') return !notification.read;
  if (typeof notification?.read_at !== 'undefined') return !notification.read_at;
  return true;
}
function sortByDateAscending(items, getDate) {
  return [...items].sort((a, b) => {
    const dateA = getDate(a);
    const dateB = getDate(b);
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;
    const tA = new Date(dateA).getTime();
    const tB = new Date(dateB).getTime();
    if (!Number.isFinite(tA)) return 1;
    if (!Number.isFinite(tB)) return -1;
    return tA - tB;
  });
}
function sortByRecent(items) {
  return [...items].sort((a, b) => {
    const dA = new Date(a?.updated_at || a?.created_at || 0).getTime();
    const dB = new Date(b?.updated_at || b?.created_at || 0).getTime();
    return (Number.isFinite(dB) ? dB : 0) - (Number.isFinite(dA) ? dA : 0);
  });
}
function formatTimer(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
function playBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.2);
    });
    setTimeout(() => ctx.close?.(), 1500);
  } catch { /* sound is optional */ }
}
function readTodayFocusCount() {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem('rf-focus-sessions');
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return parsed?.date === dayKey(new Date()) ? Number(parsed.count) || 0 : 0;
  } catch { return 0; }
}

/* -------------------------------------------------------
   Reusable Sub-components
------------------------------------------------------- */

// Smooth natural-height changes for lists and grids. No fixed max-height,
// external animation dependency, or extra data fetching.
function SmoothList({ as: Inner = 'div', className = '', children }) {
  const host = useRef(null);
  const content = useRef(null);
  const size = useRef(null);
  const animation = useRef(null);

  const measure = useCallback(() => {
    const node = host.current;
    const inner = content.current;
    if (!node || !inner) return;
    const next = inner.getBoundingClientRect().height;
    const previous = size.current;
    if (previous !== null && Math.abs(previous - next) < .5) return;
    size.current = next;
    const from = animation.current ? node.getBoundingClientRect().height : previous;
    if (animation.current) {
      animation.current.cancel();
      animation.current = null;
    }
    node.style.overflow = '';
    if (from === null || Math.abs(from - next) < 1 ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        typeof node.animate !== 'function') return;
    node.style.overflow = 'hidden';
    const active = node.animate(
      [{ height: from + 'px' }, { height: next + 'px' }],
      { duration: 340, easing: EASE },
    );
    animation.current = active;
    active.onfinish = () => {
      if (animation.current !== active) return;
      animation.current = null;
      node.style.overflow = '';
    };
  }, []);

  // Measure after a React update, before paint; observe later responsive changes.
  useLayoutEffect(() => { measure(); });
  useLayoutEffect(() => {
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (content.current) observer?.observe(content.current);
    return () => {
      observer?.disconnect();
      animation.current?.cancel();
      animation.current = null;
      size.current = null;
      if (host.current) host.current.style.overflow = '';
    };
  }, [measure]);

  return (
    <div ref={host} className="dash-size-motion">
      <Inner ref={content} className={className}>{children}</Inner>
    </div>
  );
}

function SeeMore({ total, limit, setLimit, initial = 3 }) {
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const expand = () => {
    if (timer.current) return;
    setBusy(true);
    timer.current = setTimeout(() => {
      setLimit(n => Math.min(total, n + initial));
      timer.current = null;
      setBusy(false);
    }, 350);
  };
  if (total <= initial) return null;
  return <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
    <span aria-live="polite" className={cn('text-xs tabular-nums', muted)}>Showing {Math.min(limit,total)} of {total}</span>
    <div className="ml-auto flex flex-wrap items-center gap-2">
      {limit > initial && <button type="button" className={cn(linkAction,'min-h-10 whitespace-nowrap')} disabled={busy} onClick={() => setLimit(initial)}>View less <ChevronRight size={13} className="-rotate-90"/></button>}
      {limit < total && <button type="button" className={cn(linkAction,'min-h-10 min-w-[108px] whitespace-nowrap')} disabled={busy} aria-busy={busy} aria-label={busy ? 'Loading more items' : 'View more'} onClick={expand}>{busy ? <RunningRabbit size={26} running eyeColor="currentColor"/> : <>View more <ChevronRight size={13} className="rotate-90"/></>}</button>}
    </div>
  </div>;
}

function LayoutViewGlyph({ grid }) {
  return <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    {grid ? <><rect x="2" y="2" width="7" height="7" rx="1.6"/><rect x="11" y="2" width="7" height="7" rx="1.6"/><rect x="2" y="11" width="7" height="7" rx="1.6"/><rect x="11" y="11" width="7" height="7" rx="1.6"/></> : <>{[3,9,15].map(y=><g key={y}><rect x="2" y={y} width="3" height="3" rx="1"/><rect x="7" y={y} width="11" height="3" rx="1.25"/></g>)}</>}
  </svg>;
}

function DashboardViewToggle({ view, onChange, name }) {
  return (
    <div role="group" aria-label={`${name} layout`} className="dash-layout-switch inline-flex shrink-0 items-center gap-0.5 rounded-full border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-900">
      {[{ id: 'list', label: 'List' }, { id: 'grid', label: 'Cards' }].map(({ id, label }) => (
        <button key={id} type="button" aria-pressed={view === id} aria-label={`${name}: ${label} view`} title={`${label} view`} onClick={() => onChange(id)}
          className={cn('dash-layout-option inline-flex h-8 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-150',
            view === id ? 'bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-white' : 'text-zinc-500 dark:text-zinc-400')}>
          {id === 'grid' ? <ProjectRefLayoutGrid size={16}/> : <ProjectRefList size={16}/>}
        </button>
      ))}
    </div>
  );
}

function WorkspaceFilter({ value, onChange, teamCount, personalCount }) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const options = [
    { id: 'all', label: 'All projects', Icon: FolderOpen, tone: 'sky' },
    { id: 'team', label: 'Team projects', count: teamCount, Icon: Users, tone: 'yellow' },
    { id: 'personal', label: 'Personal projects', count: personalCount, Icon: UserRound, tone: 'violet' },
    { id: 'active', label: 'Active', Icon: Activity, tone: 'sky' },
    { id: 'review', label: 'In review', Icon: ClipboardList, tone: 'amber' },
    { id: 'completed', label: 'Completed', Icon: CheckCircle2, tone: 'emerald' },
  ];
  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => { if (!root.current?.contains(event.target)) setOpen(false); };
    const escape = (event) => { if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  const selected = options.find(item => item.id === value) || options[0];
  return (
    <div ref={root} className="dash-workspace-filter">
      <button ref={trigger} type="button" title={`Filter: ${selected.label}`} aria-label={`Filter projects: ${selected.label}`} aria-expanded={open} aria-controls="dashboard-workspace-filters" onClick={() => setOpen(v => !v)}
        className={cn('dash-filter-trigger inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200', value !== 'all' && '!border-zinc-300 !bg-zinc-100 !text-zinc-900 dark:!border-zinc-600 dark:!bg-zinc-800 dark:!text-white')}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-zinc-600 dark:text-zinc-300"><path d="M4 6h16M7 12h10M10 18h4"/><circle cx="8" cy="6" r="1.8" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.8" fill="currentColor" stroke="none"/></svg>
        <span className="dash-filter-label">{value === 'all' ? 'Filter' : selected.label}</span>
        <ChevronRight size={12} className={cn('dash-filter-chevron transition-transform', open ? '-rotate-90' : 'rotate-90')}/>
      </button>
      <div id="dashboard-workspace-filters" data-open={open} aria-hidden={!open} ref={node => { if (node) node.inert = !open; }}
        className="dash-workspace-filter-menu dash-menu-motion rounded-[22px] border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-700 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-2 px-2 pb-1 pt-1">
          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Filter projects</span>
          {value !== 'all' && <button type="button" className="rounded-full px-2 py-1 text-xs font-semibold text-zinc-700 dark:text-zinc-300" onClick={() => { onChange('all'); setOpen(false); trigger.current?.focus(); }}>Reset</button>}
        </div>
        <div role="group" aria-label="Project filters" className="space-y-0.5">
          {options.map(({id, label, count, Icon, tone}) => (
            <button key={id} type="button" aria-pressed={value === id} onClick={() => { onChange(id); setOpen(false); trigger.current?.focus(); }}
              className={cn('flex min-h-10 w-full min-w-0 items-center gap-2 rounded-full px-2.5 text-left text-xs font-medium text-zinc-700 dark:text-zinc-200', value === id && 'bg-zinc-100 font-semibold text-zinc-900 dark:bg-zinc-800 dark:text-white')}>
              <span className={cn('grid h-7 w-7 shrink-0 place-items-center rounded-full', iconSurfaces[tone])}><Icon size={14}/></span>
              <span className="min-w-0 flex-1">{label}</span>
              {count != null && <span className="shrink-0 tabular-nums text-zinc-500 dark:text-zinc-400">{count}</span>}
              {value === id && <CheckCircle2 size={15} className={dashTones.neutral}/>} 
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, children, filled = true }) {
  return (
    <div className="dash-detail-row flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 text-sm">
      <span className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <Icon size={15} className={cn('shrink-0', filled ? toneFor(Icon) : 'text-zinc-400 dark:text-zinc-500')} />
        {label}
      </span>
      <span className="min-w-0 break-words text-right font-semibold text-zinc-800 dark:text-zinc-100">{children}</span>
    </div>
  );
}

function SectionCard({ title, description, action, children, className = '', icon: Icon }) {
  return (
    <section className={cn(card, 'dash-panel flex min-w-0 flex-col overflow-hidden', className)}>
      <div className="dash-section-header flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-zinc-100 bg-transparent px-4 py-3.5 dark:border-zinc-700/60 dark:bg-transparent sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-9 w-9', surfaceFor(Icon))}>
              <Icon aria-hidden="true" size={18} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className={cn('text-base font-bold break-words', heading)}>{title}</h2>
            {description && (
              <p className={cn('mt-0.5 break-words text-xs leading-5 sm:text-[13px]', muted)}>
                {description}
              </p>
            )}
          </div>
        </div>
        {action ? <div className="max-w-full shrink-0">{action}</div> : null}
      </div>
      <div className="dash-section-body min-w-0 flex-1 p-4">{children}</div>
    </section>
  );
}

function StatisticsStrip({ items }) {
  return (
    <div className="grid min-w-0 gap-2.5" aria-label="Workspace statistics">
      {[items.slice(0, 4), items.slice(4)].filter(group => group.length).map((group, index) => (
    <section key={index} className="dashboard-stats min-w-0 overflow-hidden rounded-full border border-zinc-200/90 bg-white px-1 py-0.5 shadow-[0_1px_2px_rgba(24,24,27,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none" aria-label={index === 0 ? "Project and task statistics" : "Invitations and group statistics"}>
      <div className="dashboard-stat-scroll rounded-[inherit]" role="region" tabIndex={0} aria-label={index === 0 ? "Project and task totals" : "Invitations and group totals"}>
        <div className="dashboard-stat-track">
          {group.map(({ label, value, icon: MetricIcon, to, description }) => (
            <div key={label} className="dash-metric-cell min-w-0 px-1">
              <Link to={to} title={description} className="dash-metric flex min-h-11 items-center gap-2 rounded-full px-3 py-2 text-left xl:px-4">
                <MetricIcon size={18} className={typeof value === 'number' && value > 0 ? toneFor(MetricIcon) : 'text-zinc-400 dark:text-zinc-500'} />
                <span className="whitespace-nowrap text-sm font-medium text-zinc-700 dark:text-zinc-200">{label}</span>
                <span className="ml-auto shrink-0 text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">{value}</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
      ))}
    </div>
  );
}

function ProgressRing({ percent, size = 56, stroke = 5 }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safePercent = Number.isFinite(Number(percent)) ? Math.max(0, Math.min(100, Number(percent))) : 0;
  const offset = circumference - (safePercent / 100) * circumference;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="Focus score out of 100"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safePercent}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke}
          className="stroke-zinc-200 dark:stroke-zinc-700" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          className="stroke-[#3D5875] transition-[stroke-dashoffset] duration-500 dark:stroke-[#6885A5]" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-zinc-950 dark:text-white">
        {safePercent}%
      </span>
    </div>
  );
}

function ProgressBar({ value, label, barClass = 'bg-[#3D5875] dark:bg-[#6885A5]' }) {
  const progress = Math.min(100, Math.max(0, Number(value) || 0));
  return (
    <div
      className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"
      role="progressbar"
      aria-label={label || 'Progress'}
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300', barClass)}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function StatusPill({ status }) {
  const normalized = normalizeStatus(status);
  const tone = isCompletedStatus(normalized) || normalized === 'active' ? 'emerald'
    : ['rejected','declined','cancelled','blocked','overdue','changes requested','expired','edit declined'].includes(normalized) ? 'rose'
    : ['pending','awaiting','awaiting response','awaiting approval','awaiting members','under review','in review','waiting for project approval','waiting for resubmission approval','approval requested'].includes(normalized) ? 'amber'
    : ['in progress','submitted','ongoing','scheduled','editing available'].includes(normalized) ? 'sky'
    : ['private','personal','personal project'].includes(normalized) ? 'violet'
    : normalized === 'team project' ? 'amber' : 'neutral';
  const label = normalized === 'personal' ? 'Personal project' : normalized === 'waiting for resubmission approval' ? 'Waiting for resubmit approval' : normalized;
  const Icon = normalized === 'expired' ? ExpiredWarning : normalized === 'submitted' ? FileText : tone === 'emerald' ? CheckCircle2 : tone === 'rose' ? AlertCircle : tone === 'amber' ? Clock : tone === 'sky' ? Activity : FileText;
  return (
    <span className={cn('inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize', iconSurfaces[tone])}>
      <Icon size={12} aria-hidden="true" />
      <span className="break-words">{label}</span>
    </span>
  );
}

function DifficultyPill({ level }) {
  const normalized = normalizeStatus(level, '');
  if (!normalized) return null;
  const tone =
    ['easy', 'beginner'].includes(normalized) ? 'emerald'
    : ['advanced', 'hard', 'expert'].includes(normalized) ? 'rose'
    : 'amber';
  return (
    <span className={cn('inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize', iconSurfaces[tone])}>
      {normalized}
    </span>
  );
}

function WorkspaceStatusBadge({ status }) {
  const [tone, Icon, label] = projectStatusMeta(status);
  return <span className={cn('inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize', iconSurfaces[tone])}><Icon size={12}/><span className="break-words">{label}</span></span>;
}

function EmptyState({ icon: Icon = FolderOpen, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center dash-inner-card border border-dashed border-zinc-200 bg-white px-4 py-6 text-center dark:border-zinc-700/60 dark:bg-zinc-900 sm:py-10">
      <div className={cn(iconBox, 'h-12 w-12 sm:h-14 sm:w-14')}>
        <Icon size={22} />
      </div>
      <h3 className={cn('mt-3 text-sm sm:text-base', heading)}>{title}</h3>
      <p className={cn('mt-1 max-w-sm text-xs leading-5 sm:text-sm', muted)}>{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

function DashboardRefreshButton({ busy = false, disabled = false, onClick, retry = false, className = '' }) {
  return (
    <RabbitRefreshButton
      onClick={onClick}
      refreshing={busy}
      disabled={disabled || busy}
      label={retry ? 'Try again' : 'Refresh'}
      busyLabel={retry ? 'Retrying workspace…' : 'Refreshing workspace…'}
      refreshingLabel={retry ? 'Retrying…' : 'Refreshing…'}
      aria-label={retry ? 'Retry dashboard' : 'Refresh dashboard'}
      size={28}
      eyeColor="var(--dash-rabbit-eye)"
      className={cn(
        retry ? primaryButton : secondaryButton,
        'dash-rabbit-button min-h-11 min-w-0 gap-1.5 whitespace-nowrap px-2.5 text-xs sm:px-4 sm:text-sm',
        retry && 'dash-rabbit-retry',
        busy && 'disabled:cursor-wait disabled:opacity-100',
        className,
      )}
    />
  );
}

function LoadingState() {
  return (
    <div className="dash-loading-layout mt-3" aria-busy="true">
      <div aria-hidden="true" className={cn(card, 'dash-ghost-header shrink-0 flex items-center p-3 sm:p-4')}>
        <div className="flex w-full min-w-0 flex-wrap items-center justify-between gap-3.5">
          <div className="dash-ghost-profile flex items-center gap-3.5">
            <span className="dash-ghost-shape h-12 w-12 shrink-0 sm:h-16 sm:w-16" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="dash-ghost-shape h-5 w-4/5 max-w-[280px]" />
              <div className="dash-ghost-shape h-3.5 w-full max-w-[350px]" />
            </div>
          </div>
          <div className="dash-header-actions dash-ghost-actions">
            <span className="dash-ghost-shape h-10 min-w-0 sm:h-11" />
            <span className="dash-ghost-shape h-10 min-w-0 sm:h-11" />
            <span className="dash-new-project dash-ghost-shape h-10 min-w-0 sm:h-11" />
          </div>
        </div>
      </div>
      <section className={cn(card, 'dash-loading-card px-4 py-2')}>
        <div role="status" aria-live="polite" className="dash-loading-track text-zinc-600 dark:text-zinc-300">
          <span aria-hidden="true" className="inline-flex h-16 w-20 shrink-0 items-center justify-center text-zinc-600 dark:text-zinc-300">
            <RunningRabbit size={64} running={true} eyeColor="var(--dash-load-eye, #3d5875)" />
          </span>
          <p className={cn('text-center text-sm leading-5',heading)}>Opening workspace…</p>
        </div>
      </section>
    </div>
  );
}

function ErrorState({ error, onRetry, refreshing }) {
  return (
    <div className={cn(card, 'mx-auto w-full max-w-xl p-6 text-center sm:p-8')}>
      <div className={cn(iconBox, 'mx-auto h-12 w-12 text-rose-600 dark:text-rose-400')}>
        <AlertCircle size={22} />
      </div>
      <h2 className={cn('mt-4 text-base sm:text-lg', heading)}>Could not load dashboard</h2>
      <p className={cn('mx-auto mt-2 max-w-md text-xs leading-5 sm:text-sm sm:leading-6', muted)}>
        {error?.message || 'Something went wrong while loading your data.'}
      </p>
      <DashboardRefreshButton retry busy={refreshing} onClick={onRetry} className="mt-5 min-w-[142px]" />
    </div>
  );
}

function WorkspaceInsights({ items }) {
  return (
    <section className="hidden min-w-0 px-1 py-2 lg:block" aria-label="Workspace insights">
      <div className="mb-4 flex min-w-0 items-center gap-3 px-2">
        <Activity aria-hidden="true" size={23} className={dashTones.sky} />
        <div className="min-w-0">
          <h2 className={cn('text-base', heading)}>Workspace insights</h2>
          <p className={cn('mt-0.5 text-xs', muted)}>Live metrics across your projects, tasks, and notifications.</p>
        </div>
      </div>
      <div className="dashboard-insights">
        {items.map(({ label, value, detail, progress, icon: Icon, to }) => {
          const content = (
            <>
              <dt className="flex min-w-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <Icon aria-hidden="true" size={17} className={cn('shrink-0', value === '—' || value === 0 ? dashTones.neutral : toneFor(Icon))} />
                <span className="min-w-0 flex-1 break-words">{label}</span>
                {to && <ArrowRight aria-hidden="true" size={13} className="shrink-0 text-zinc-400" />}
              </dt>
              <dd className={cn('mt-2 break-words text-xl tabular-nums leading-tight', heading)}>{value}</dd>
              {detail && <dd className={cn('mt-1 break-words text-xs', muted)}>{detail}</dd>}
              {progress !== undefined && <dd className="mt-3"><ProgressBar value={progress} label={label} /></dd>}
            </>
          );
          return (
            <div key={label} className="insight-cell">
              {to ? (
                <Link to={to} className="insight-content insight-link">
                  <dl>{content}</dl>
                </Link>
              ) : (
                <dl className="insight-content">{content}</dl>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function LiveClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const time = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).format(now);
  const date = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(now);
  const second = now.getSeconds();
  const minute = now.getMinutes() + second / 60;
  const hour = (now.getHours() % 12) + minute / 60;
  return (
    <div className="flex items-center gap-4">
      <svg aria-hidden="true" viewBox="0 0 100 100" className="h-12 w-12 shrink-0">
        <circle cx="50" cy="50" r="47" className="fill-white stroke-zinc-200 dark:fill-zinc-900 dark:stroke-zinc-700" strokeWidth="2" />
        {Array.from({ length: 12 }, (_, index) => (
          <line key={index} x1="50" y1="10" x2="50" y2={index % 3 === 0 ? 16 : 13} transform={`rotate(${index * 30} 50 50)`}
            className={index % 3 === 0 ? 'stroke-[#3D5875] dark:stroke-[#6885A5]' : 'stroke-zinc-400 dark:stroke-zinc-500'}
            strokeWidth={index % 3 === 0 ? 2 : 1.5} strokeLinecap="round" />
        ))}
        <line x1="50" y1="54" x2="50" y2="29" transform={`rotate(${hour * 30} 50 50)`} className="stroke-zinc-900 dark:stroke-white" strokeWidth="4" strokeLinecap="round" />
        <line x1="50" y1="55" x2="50" y2="19" transform={`rotate(${minute * 6} 50 50)`} className="stroke-zinc-700 dark:stroke-zinc-200" strokeWidth="2.75" strokeLinecap="round" />
        <line x1="50" y1="60" x2="50" y2="16" transform={`rotate(${second * 6} 50 50)`} className="stroke-[#3D5875] dark:stroke-[#6885A5]" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="50" cy="50" r="3" className="fill-[#3D5875] dark:fill-[#6885A5]" />
      </svg>
      <div className="min-w-0">
        <p className={cn('text-xs font-medium', muted)}>Local time</p>
        <time dateTime={now.toISOString()} className="mt-0.5 block text-xl font-bold tabular-nums tracking-tight text-zinc-950 dark:text-white">
          {time}
        </time>
        <p className={cn('mt-0.5 text-xs', muted)}>{date}</p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   Timer Card (Desktop)
------------------------------------------------------- */

const TIMER_MODES = [
  { id: 'focus', label: 'Focus', minutes: 25 },
  { id: 'short', label: 'Short break', minutes: 5 },
  { id: 'long', label: 'Long break', minutes: 15 },
];
const TIMER_PRESETS = [5, 15, 25, 45, 60];

function TimerCard() {
  const [mode, setMode] = useState('focus');
  const [duration, setDuration] = useState(25 * 60);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [sessionsToday, setSessionsToday] = useState(readTodayFocusCount);
  const endAtRef = useRef(0);
  const originalTitleRef = useRef(typeof document !== 'undefined' ? document.title : '');

  const minutes = Math.floor(duration / 60);
  const seconds = duration % 60;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(id);
        setRunning(false);
        setFinished(true);
        toast.success(mode === 'focus' ? 'Focus session completed' : 'Break completed');
        playBeep();
        if (mode === 'focus') {
          setSessionsToday((prev) => {
            const next = prev + 1;
            try {
              localStorage.setItem('rf-focus-sessions', JSON.stringify({ date: dayKey(new Date()), count: next }));
            } catch { /* ignore */ }
            return next;
          });
        }
      }
    }, 250);
    return () => clearInterval(id);
  }, [running, mode]);

  useEffect(() => {
    if (running) {
      document.title = `${formatTimer(remaining)} · Timer`;
    } else {
      document.title = originalTitleRef.current;
    }
    return () => {
      document.title = originalTitleRef.current;
    };
  }, [running, remaining]);

  const applyDuration = useCallback((totalSeconds) => {
    const safe = Math.min(999 * 60 + 59, Math.max(0, Math.floor(totalSeconds) || 0));
    setDuration(safe);
    setRemaining(safe);
    setRunning(false);
    setFinished(false);
  }, []);

  const switchMode = (nextMode) => {
    const changed = mode !== nextMode.id || duration !== nextMode.minutes * 60 || running || remaining !== duration;
    setMode(nextMode.id);
    applyDuration(nextMode.minutes * 60);
    if (changed) toast.info(`${nextMode.label} timer selected`);
  };

  const toggle = () => {
    if (running) {
      setRunning(false);
      toast.info('Timer paused');
      return;
    }
    const start = remaining > 0 ? remaining : duration;
    if (start <= 0) {
      toast.error('Set a timer duration first');
      return;
    }
    const resuming = remaining > 0 && remaining < duration;
    setRemaining(start);
    setFinished(false);
    endAtRef.current = Date.now() + start * 1000;
    setRunning(true);
    toast.success(resuming ? 'Timer resumed' : 'Timer started');
  };

  const reset = () => {
    setRunning(false);
    setFinished(false);
    setRemaining(duration);
    toast.info('Timer reset');
  };

  const elapsedPercent = duration > 0 ? ((duration - remaining) / duration) * 100 : 0;
  const inputClass =
    'rounded-full h-10 w-full border border-zinc-200 bg-zinc-50 px-3 text-center text-sm font-medium tabular-nums text-zinc-950 outline-none transition-colors focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/15 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-white';

  return (
    <SectionCard
      title="Sprint timer"
      icon={TimerIcon}
      description="Track study and coding sprints."
      action={
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          {sessionsToday} today
        </span>
      }
    >
      <div className="flex flex-col items-center">
        <div className="mb-3 flex flex-wrap justify-center gap-1.5">
          {TIMER_MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => switchMode(m)} className={pillButton(mode === m.id)}>
              {m.label}
            </button>
          ))}
        </div>

        <div className="relative mx-auto my-2 aspect-square w-full max-w-[184px]">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
            <circle cx="80" cy="80" r="73" fill="none" strokeWidth="6" className="stroke-zinc-100 dark:stroke-zinc-800" />
            <circle cx="80" cy="80" r="73" fill="none" strokeWidth="6" strokeLinecap="round"
              pathLength="100" strokeDasharray="100" strokeDashoffset={100 - Math.min(100, Math.max(0, elapsedPercent))}
              className="stroke-[#3D5875] dark:stroke-[#6885A5] transition-[stroke-dashoffset] duration-300" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-5">
            <span className={cn('text-xs font-medium', muted)}>{finished ? 'Time is up' : running ? 'Running' : remaining === duration ? 'Ready' : 'Paused'}</span>
            <p role="timer" className={cn('text-3xl font-semibold tabular-nums tracking-tight text-zinc-950 dark:text-white', finished && 'animate-pulse')}>{formatTimer(remaining)}</p>
          </div>
          <span role="progressbar" aria-label="Timer progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(elapsedPercent)} className="sr-only" />
        </div>

        <div className="mt-4 flex w-full items-center gap-2">
          <button type="button" onClick={toggle} className={cn(primaryButton, 'flex-1')}>
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? 'Pause' : remaining < duration && remaining > 0 ? 'Resume' : 'Start'}
          </button>
          <button type="button" onClick={reset} className={secondaryButton} aria-label="Reset timer">
            <RotateCcw size={15} />
            <span>Reset</span>
          </button>
        </div>

        <div className="mt-4 w-full border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
          <div className="flex flex-wrap gap-1.5">
            {TIMER_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  applyDuration(preset * 60);
                  toast.info(`Timer set to ${preset} minutes`);
                }}
                className={pillButton(duration === preset * 60)}
              >
                {preset}m
              </button>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className={cn('mb-1 block text-xs', muted)}>Minutes</span>
              <input type="number" min={0} max={999} value={minutes} disabled={running}
                onChange={(e) => applyDuration(Math.max(0, Number(e.target.value) || 0) * 60 + seconds)} className={inputClass} />
            </label>
            <label className="block">
              <span className={cn('mb-1 block text-xs', muted)}>Seconds</span>
              <input type="number" min={0} max={59} value={seconds} disabled={running}
                onChange={(e) => applyDuration(minutes * 60 + Math.min(59, Math.max(0, Number(e.target.value) || 0)))}
                className={inputClass} />
            </label>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

/* -------------------------------------------------------
   Calendar Card (Desktop)
------------------------------------------------------- */

const WEEKDAYS_FULL = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function CalendarCard({ events }) {
  const today = startOfDay(new Date());
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(() => dayKey(today));

  const eventsByDay = useMemo(() => {
    const map = new Map();
    events.forEach((event) => {
      const date = toDate(event.deadline);
      if (!date) return;
      const key = dayKey(date);
      map.set(key, [...(map.get(key) || []), event]);
    });
    return map;
  }, [events]);

  const cells = useMemo(() => {
    const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - offset);
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return { date, key: dayKey(date), inMonth: date.getMonth() === cursor.getMonth() };
    });
  }, [cursor]);

  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(cursor);
  const todayKey = dayKey(today);
  const selectedEvents = eventsByDay.get(selected) || [];
  const [eventLimit, setEventLimit] = useState(3);
  useEffect(() => setEventLimit(3), [selected]);
  const shiftMonth = (delta) => setCursor((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  const goToday = () => { setCursor(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(todayKey); };

  const navButton =
    'flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition-colors dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 ';

  return (
    <SectionCard
      title="Calendar"
      icon={CalendarDays}
      description="Deadlines are marked with a dot."
      action={
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={goToday} className={cn(secondaryButton, 'min-h-9 px-3 text-xs')}>
            Today
          </button>
          <button type="button" onClick={() => shiftMonth(-1)} className={navButton} aria-label="Previous month">
            <ChevronLeft size={15} />
          </button>
          <button type="button" onClick={() => shiftMonth(1)} className={navButton} aria-label="Next month">
            <ChevronRight size={15} />
          </button>
        </div>
      }
    >
      <p className={cn('mb-3 text-sm', heading)}>{monthLabel}</p>

      <div className="dash-calendar-days gap-1 text-center">
        {WEEKDAYS_FULL.map((day) => (
          <span key={day} className={cn('pb-1.5 text-xs font-medium', muted)}>
            {day}
          </span>
        ))}
        {cells.map(({ date, key, inMonth }) => {
          const count = eventsByDay.get(key)?.length || 0;
          const isToday = key === todayKey;
          const isSelected = key === selected;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setSelected(key)}
              aria-label={`${date.toDateString()}${count ? `, ${count} deadline${count === 1 ? '' : 's'}` : ''}`}
              aria-pressed={isSelected}
              aria-current={isToday ? 'date' : undefined}
              className={cn(
                'dash-calendar-day relative flex min-w-0 flex-col items-center justify-center rounded-full border border-transparent text-sm tabular-nums',
                isToday
                  ? 'bg-zinc-900 font-semibold text-white dark:bg-zinc-200 dark:text-zinc-950'
                  : isSelected
                    ? 'border-zinc-400 bg-white font-semibold text-zinc-900 dark:border-zinc-500 dark:bg-zinc-900 dark:text-zinc-100'
                    : inMonth
                      ? 'text-zinc-800 dark:text-zinc-200 '
                      : 'text-zinc-300 dark:text-zinc-600',
              )}
            >
              {date.getDate()}
              {count > 0 && (
                <span className={cn('absolute bottom-1.5 h-1 w-1 rounded-full', isToday ? 'bg-white' : 'bg-[#3D5875] dark:bg-[#8FB0D3]')} />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
        <p className={cn('text-xs', muted)}>
          {formatDate(selected)} · {selectedEvents.length} deadline{selectedEvents.length === 1 ? '' : 's'}
        </p>
        {selectedEvents.length ? (
          <div className="mt-2.5"><SmoothList as="ul" className="space-y-2">
            {selectedEvents.slice(0,eventLimit).map((event, index) => (
              <li
                key={`${event.kind}-${event.title}-${index}`}
                className="flex items-center gap-3 dash-inner-card border border-zinc-200 px-3 py-2 dark:border-zinc-700/60"
              >
                <div className={cn(iconBox, 'h-8 w-8')}>
                  {event.kind === 'project' ? <FolderKanban size={15} /> : <ClipboardList size={15} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-zinc-950 dark:text-white">{event.title}</p>
                  <p className={cn('text-xs capitalize', muted)}>{event.kind}</p>
                </div>
              </li>
            ))}
          </SmoothList></div>
        ) : (
          <p className={cn('mt-2 text-xs', muted)}>No deadlines on this day.</p>
        )}
        <SeeMore total={selectedEvents.length} limit={eventLimit} setLimit={setEventLimit}/>
      </div>
    </SectionCard>
  );
}

/* -------------------------------------------------------
   ProjectCard (Matches "Your workspaces" Cards)
------------------------------------------------------- */

const moduleCardSurface = 'dash-module-surface min-w-0 border-0 bg-white shadow-none dark:bg-zinc-900';
const referenceProjectCard = 'dash-reference-project-card min-w-0 rounded-[28px] border-0 bg-white shadow-none dark:bg-zinc-900 sm:rounded-[34px]';
const referenceProjectChip = 'inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';

function ReferenceProjectBadge({ status }) {
  const [tone, fallbackIcon, label] = projectStatusMeta(status);
  const icons = {
    draft: ProjectRefFileEdit, personal: ProjectRefLock, 'team project': ProjectRefUsers,
    'awaiting members': ProjectRefPendingIcon, submitted: ProjectRefSend,
    'under review': ProjectRefReviewIcon, 'changes requested': ProjectRefChangesRequestedIcon,
    approved: ProjectRefCheckCircle2, rejected: ProjectRefDeclinedIcon, archived: ProjectRefArchiveIcon,
  };
  const Icon = icons[status] || fallbackIcon;
  return <span className={cn('inline-flex min-w-0 max-w-full items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', iconSurfaces[tone])}>
    <Icon size={12} className="shrink-0" aria-hidden="true"/><span className="break-words">{label}</span>
  </span>;
}

function ReferenceProjectFolder({ status, size }) {
  return <span className={cn(iconBox, 'h-11 w-11', iconSurfaces[projectStatusMeta(status)[0]])}><ProjectRefFolderOpen size={size} aria-hidden="true"/></span>;
}

function ReferenceProjectProgress({ value, color, title }) {
  return <div className="min-w-0">
    <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
      <span className={muted}>Progress</span><span className="font-semibold tabular-nums text-zinc-800 dark:text-zinc-200">{value}%</span>
    </div>
    <ProgressBar value={value} barClass={color} label={`${title} progress`} />
  </div>;
}

function ReferenceProjectMetaRow({ Icon, children, tone }) { return <div className="flex min-w-0 items-center gap-2.5">
    <Icon size={15} className={cn('shrink-0',tone || 'text-zinc-500 dark:text-zinc-400')}/>
    <span className="min-w-0 break-words text-zinc-700 dark:text-zinc-300">{children}</span>
  </div>; }

function ReferenceProjectMeta({ project }) {
  const rawMembers = project?.members_count ?? project?.team_size ?? project?.members?.length;
  const members = rawMembers != null && rawMembers !== '' && Number.isFinite(Number(rawMembers)) ? Math.max(0, Number(rawMembers)) : null;
  const deadline = getProjectDeadline(project) || project?.target_end_date;
  const updatedAt = getProjectUpdatedDate(project);
  const type = project?.project_type || project?.type;
  return <div className="space-y-2 text-sm">
    {type && <ReferenceProjectMetaRow Icon={ProjectRefBriefcaseBusiness}><span className="capitalize">{String(type).replace(/_/g,' ')}</span></ReferenceProjectMetaRow>}
    {members !== null && <ReferenceProjectMetaRow Icon={ProjectRefUsers}>{members} member{members === 1 ? '' : 's'}</ReferenceProjectMetaRow>}
    {deadline && toDate(deadline) && <ReferenceProjectMetaRow Icon={ProjectRefFlag}>{formatDate(deadline)} {getDeadlineLabel(deadline) && <span className={cn('ml-1 text-xs font-medium',muted)}>{getDeadlineLabel(deadline)}</span>}</ReferenceProjectMetaRow>}
    <ReferenceProjectMetaRow Icon={ProjectRefCalendarDays} tone="text-sky-600 dark:text-sky-400">Updated {updatedAt && toDate(updatedAt) ? formatDate(updatedAt) : 'not available'}</ReferenceProjectMetaRow>
  </div>;
}

function ProjectCard({ project, view = 'grid' }) {
  const [copyDone, setCopyDone] = useState(false);
  const copyTimer = useRef(null);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const title = getProjectTitle(project);
  const code = getProjectCode(project);
  const description = project?.short_description || project?.description || project?.summary;
  const status = getProjectStatus(project);
  const teamProject = isTeamProject(project);
  const personal = isPersonalProject(project);
  const faculty = ['faculty', 'faculty visible'].includes(normalizeStatus(project?.visibility, ''));
  const category = project?.category?.name || (typeof project?.category === 'string' ? project.category : '');
  const projectId = project?.id ?? project?.project_id;
  const updatedAt = getProjectUpdatedDate(project);
  const raw = project?.progress ?? project?.progress_percentage ?? project?.completion_percentage;
  const progress = raw != null && raw !== '' && Number.isFinite(Number(raw)) ? getProgress(project) : null;
  const colors = { emerald:'bg-emerald-500 dark:bg-emerald-400', red:'bg-rose-500 dark:bg-rose-400', rose:'bg-rose-500 dark:bg-rose-400', orange:'bg-orange-500 dark:bg-orange-400', amber:'bg-amber-500 dark:bg-amber-400', yellow:'bg-yellow-500 dark:bg-yellow-400', violet:'bg-violet-500 dark:bg-violet-400', sky:'bg-sky-500 dark:bg-sky-400', neutral:'bg-zinc-400 dark:bg-zinc-500' };
  const barColor = colors[progress === 100 ? 'emerald' : projectStatusMeta(status)[0]] || colors.neutral;
  const path = projectId != null && projectId !== '' ? `/app/projects/${encodeURIComponent(projectId)}` : null;
  const ProjectLink = path ? Link : 'div';

  async function copyCode(event) {
    event.preventDefault(); event.stopPropagation();
    if (!code) return;
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(String(code)); setCopyDone(true);
      toast.success('Copied');
      copyTimer.current = window.setTimeout(() => setCopyDone(false), 1500);
    } catch { setCopyDone(false); toast.error('Could not copy Project ID'); }
  }

  const copyButton = code ? <button type="button" onClick={copyCode} title="Copy Project ID" aria-label="Copy project ID" className="inline-flex min-h-9 w-fit max-w-full min-w-0 items-center gap-1.5 rounded-full bg-sky-50 px-2.5 font-mono text-xs font-medium text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
    <ProjectRefHash size={12}/><span className="truncate">{code}</span>{copyDone ? <ProjectRefCheck size={13} className="text-emerald-600 dark:text-emerald-400"/> : <ProjectRefCopy size={13}/>}
  </button> : null;
  const openButton = path ? <Link to={path} className={cn(openAction, 'min-h-10 whitespace-nowrap')} aria-label={`Open ${title}`}>Open <ProjectRefArrowUpRight size={14}/></Link> : null;
  const badges = <>
    <ReferenceProjectBadge status={status}/>
    {teamProject && status !== 'team project' && <span className={cn('inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',iconSurfaces.yellow)}><ProjectRefUsers size={12}/>Team project</span>}
    {personal && status !== 'personal' && <span className={cn('inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',iconSurfaces.violet)}><ProjectRefLock size={12}/>Personal project</span>}
    {faculty && <span className={cn('inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',iconSurfaces.sky)}><ProjectRefGraduationCap size={12}/>Faculty</span>}
  </>;

  if (view === 'list') return (
    <article className={cn(referenceProjectCard,'dash-reference-project-row flex flex-col gap-3 p-4')}>
      <ProjectLink {...(path ? {to:path} : {})} className="flex min-w-0 flex-1 items-center gap-4 rounded-2xl">
        <ReferenceProjectFolder status={status} size={20}/>
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-bold text-zinc-950 dark:text-white">{title}</h3>
          <p className={cn('mt-0.5 truncate text-xs',muted)}>{description || category || 'No description'}</p>
        </div>
      </ProjectLink>
      <div className="dash-reference-project-meta flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
        {badges}
        {progress !== null && <div className="w-28 max-w-full"><ReferenceProjectProgress value={progress} color={barColor} title={title}/></div>}
        <span className={cn('inline-flex items-center gap-1.5 text-xs',muted)}><ProjectRefCalendarDays size={13} className="shrink-0 text-sky-600 dark:text-sky-400"/>{updatedAt && toDate(updatedAt) ? formatDate(updatedAt) : 'N/A'}</span>
        <div className="dash-reference-project-actions flex min-w-0 flex-wrap items-center justify-between gap-2">{copyButton}{openButton}</div>
      </div>
    </article>
  );

  return (
    <article className={cn(referenceProjectCard,'flex min-w-0 flex-col overflow-hidden')}>
      <ProjectLink {...(path ? {to:path} : {})} className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <ReferenceProjectFolder status={status} size={21}/>
            <div className="min-w-0"><h3 className="break-words text-base font-bold text-zinc-950 dark:text-white">{title}</h3>
              {code && <p className={cn('mt-0.5 truncate font-mono text-[11px]',muted)}>{code}</p>}
            </div>
          </div>
          {path && <ProjectRefArrowUpRight size={17} className="mt-1 shrink-0 text-zinc-400"/>}
        </div>
        <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center gap-2">{badges}
            {category && <span className={referenceProjectChip}><ProjectRefGraduationCap size={12} className="shrink-0 text-sky-600 dark:text-sky-400"/><span className="truncate">{category}</span></span>}
          </div>
          {description && <p className={cn('mt-3 line-clamp-3 break-words text-sm leading-6',muted)}>{description}</p>}
          {progress !== null && <div className="mt-4"><ReferenceProjectProgress value={progress} color={barColor} title={title}/></div>}
          <div className="mt-3.5 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60"><ReferenceProjectMeta project={project}/></div>
        </div>
      </ProjectLink>
      <footer className="dash-reference-project-footer mt-auto flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-2 border-t border-zinc-100 bg-white px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-900 sm:px-5">
        {copyButton}{openButton}
      </footer>
    </article>
  );
}

function TaskRow({ task, view = 'list' }) {
  const status = getTaskStatus(task);
  const deadline = getTaskDeadline(task);
  const validDeadline = toDate(deadline);
  const completed = isCompletedStatus(status);
  const deadlineLabel = completed || !validDeadline ? null : getDeadlineLabel(deadline);
  const overdue = !completed && isOverdueDeadline(deadline);
  const taskTone = overdue ? 'rose' : completed ? 'emerald' : projectStatusMeta(status)[0];
  const title = getTaskTitle(task);
  const description = task?.description && task.description !== title ? task.description : null;
  const glyph = <span className={cn(iconBox, 'h-11 w-11', iconSurfaces[taskTone])}><ClipboardList size={20}/></span>;
  const due = deadlineLabel && <span className={cn('inline-flex max-w-full shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-semibold', overdue ? iconSurfaces.rose : iconSurfaces.neutral)}>{deadlineLabel}</span>;
  if (view === 'list') return (
    <article className={cn(moduleCardSurface, 'dash-task-list-row flex min-w-0 flex-wrap items-center justify-between gap-3 p-4')}>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {glyph}
        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-bold text-zinc-950 dark:text-white">{title}</h3>
          <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-2">
            <StatusPill status={status}/>
            {validDeadline && <span className={cn('inline-flex items-center gap-1.5 text-xs',muted)}><CalendarDays size={13} className={dashTones.amber}/>{formatDate(deadline)}</span>}
          </div>
        </div>
      </div>
      {due}
    </article>
  );
  return (
    <article className={cn(moduleCardSurface, 'flex min-w-0 flex-col overflow-hidden')}>
      <header className="flex items-center gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60">{glyph}<h3 className="min-w-0 flex-1 break-words text-base font-bold text-zinc-950 dark:text-white">{title}</h3></header>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div><StatusPill status={status}/></div>
        {description && <p className={cn('line-clamp-3 break-words text-sm leading-6',muted)}>{description}</p>}
        <InfoRow icon={CalendarDays} label="Deadline" filled={Boolean(validDeadline)}>{validDeadline ? formatDate(deadline) : 'Not set'}</InfoRow>
      </div>
      {due && <footer className="flex justify-end border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60">{due}</footer>}
    </article>
  );
}

function NextDeadlineCard({ item, timeline = [] }) {
  return (
    <SectionCard className="dash-flat-module" title="Upcoming deadlines" icon={Flag} description="Closest project & task due dates.">
      {item ? (
        <div className="space-y-3">
          <div className={cn(moduleCardSurface,"flex items-start gap-3 p-4")}>
            <div className={cn(iconBox, 'h-10 w-10')}>
              <Flag size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 break-words text-sm font-bold text-zinc-950 dark:text-white">
                {item.title}
              </p>
              <p className={cn('mt-0.5 text-xs capitalize', muted)}>Next up · {item.kind}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                <span className={cn('inline-flex items-center gap-1.5', muted)}>
                  <CalendarDays size={13} />
                  {formatDate(item.deadline)}
                </span>
                <span className="rounded-full bg-zinc-200/80 px-2.5 py-0.5 font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                  {getDeadlineLabel(item.deadline)}
                </span>
              </div>
            </div>
          </div>

          {timeline.length > 0 && (
            <ul className="space-y-1.5">
              {timeline.slice(0, 3).map((ev, idx) => {
                const overdue = isOverdueDeadline(ev.deadline);
                return (
                  <li
                    key={`${ev.kind}-${ev.title}-${idx}`}
                    className={cn(moduleCardSurface,"flex items-center justify-between gap-2 px-4 py-3 text-xs")}
                  >
                    <span className="min-w-0 truncate font-medium text-zinc-800 dark:text-zinc-200">{ev.title}</span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold',
                        overdue
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                          : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
                      )}
                    >
                      {getDeadlineLabel(ev.deadline)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : (
        <EmptyState
          icon={CheckCircle2}
          title="Nothing due"
          description="No upcoming deadlines in your tasks or projects."
        />
      )}
    </SectionCard>
  );
}

function Breakdown({ items, total, emptyLabel, ready = true }) {
  if (!ready) return <p role="status" className={cn('py-2 text-sm', muted)}>Data unavailable. Use Refresh to try again.</p>;
  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <div role="img" aria-label={items.map(item => `${item.label}: ${item.count}`).join(', ')} className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
        {items.filter(item => item.count > 0).map(item => (
          <div key={item.label} className={item.shade} style={{ width: total ? `${(item.count / total) * 100}%` : '0%' }} title={`${item.label}: ${total ? Math.round(item.count / total * 100) : 0}%`} />
        ))}
      </div>
      <ul className="space-y-2.5">
        {items.map(item => (
          <li key={item.label} className="flex min-w-0 items-center justify-between gap-3 text-sm">
            <span className={cn('flex min-w-0 items-center gap-2', muted)}>
              <span className={cn('h-2.5 w-2.5 shrink-0 rounded-full', item.dot || item.shade)} />
              <span className="min-w-0 break-words">{item.label}</span>
            </span>
            <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
              <span className="font-semibold text-zinc-950 dark:text-white">{item.count}</span>
              <span className={cn('min-w-[2.5rem] text-right text-xs', muted)}>{total ? Math.round(item.count / total * 100) : 0}%</span>
            </span>
          </li>
        ))}
      </ul>
      {!total && emptyLabel && <p className={cn('border-t border-zinc-100 pt-2 text-xs dark:border-zinc-800', muted)}>{emptyLabel}</p>}
    </div>
  );
}

function ViewModule({ to, children = 'View all' }) {
  return <Link to={to} className="dash-section-link inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300"><span>{children}</span><ArrowRight size={13} /></Link>;
}

function ModuleMessage({ query, empty }) {
  // A single rabbit in the header represents concurrent dashboard requests.
  // Independent modules use a quiet ghost, rather than duplicating that animation.
  if (query.data === undefined && (query.isLoading || query.isFetching)) {
    return (
      <div role="status" aria-busy="true" className="dash-inner-card border border-zinc-200 px-3 py-4 dark:border-zinc-700/60">
        <span className="sr-only">Loading section…</span>
        <div aria-hidden="true" className="space-y-3">
          {[0, 1].map(i => <div key={i} className="flex items-center gap-3">
            <span className="dash-ghost-shape h-8 w-8 shrink-0" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="dash-ghost-shape h-3 w-3/4" />
              <div className="dash-ghost-shape h-2.5 w-1/2" />
            </div>
          </div>)}
        </div>
      </div>
    );
  }
  return (
    <p role="status" className={cn('dash-inner-card border border-dashed border-zinc-200 px-3 py-4 text-center text-sm dark:border-zinc-700', muted)}>
      {query.isError || query.error ? 'Could not load this section. Use Refresh to try again.' : !query.isSuccess && query.data === undefined ? 'Not available yet.' : empty}
    </p>
  );
}

function meetingResponse(meeting, studentId) {
  return normalizeStatus(meeting?.participants?.find(p => p.student_id === studentId)?.response || meeting?.response, 'pending');
}

function meetingPreviewTime(value) {
  const m = String(value || '').match(/^(\d{1,2}):(\d{2})/);
  if (!m) return null;
  const hour = Number(m[1]), minute = Number(m[2]);
  if (hour > 23 || minute > 59) return null;
  return `${hour % 12 || 12}:${String(minute).padStart(2,'0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

function DashboardMeetingCard({ meeting, studentId, view, next }) {
  const response = meetingResponse(meeting, studentId);
  const needsResponse = ['pending','awaiting','awaiting response'].includes(response);
  const date = toDate(meeting.meeting_date);
  const title = meeting.title || 'Scheduled meeting';
  const time = [meetingPreviewTime(meeting.start_time), meetingPreviewTime(meeting.end_time)].filter(Boolean).join(' – ') || 'Not set';
  const path = meeting.id ? `/app/meetings/${encodeURIComponent(meeting.id)}` : '/app/meetings';
  const badge = <span className={cn(iconBox,'h-11 w-11 flex-col',iconSurfaces.sky)}>{date ? <><span className="text-[10px] font-semibold uppercase leading-none">{date.toLocaleDateString('en-IN',{month:'short'})}</span><span className="mt-0.5 text-lg font-bold leading-none tabular-nums">{date.getDate()}</span></> : <CalendarDays size={20}/>}</span>;
  const statuses = <div className="flex min-w-0 flex-wrap items-center gap-1.5"><StatusPill status={meeting.status}/><StatusPill status={response}/></div>;
  const action = <Link to={path} className={cn(needsResponse ? linkAction : openAction,'min-h-10 whitespace-nowrap')} aria-label={`${needsResponse ? 'View invitation' : 'Open meeting'}: ${title}`}>{needsResponse ? 'View invitation' : 'Open'}<ProjectRefArrowUpRight size={14}/></Link>;
  if (view === 'list') return (
    <article className={cn(moduleCardSurface,'dash-meeting-list-row flex min-w-0 flex-col gap-3 p-4')}>
      <div className="flex min-w-0 items-start gap-3">
        {badge}<div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-bold text-zinc-950 dark:text-white">{title}</h3>
          {next && <p className={cn('mt-0.5 text-xs',muted)}>Next meeting</p>}
          <div className="mt-1.5">{statuses}</div>
        </div>
      </div>
      <div className="dash-meeting-list-bottom flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2 dark:border-zinc-700/60">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
        <span className="inline-flex min-w-0 items-center gap-1.5"><CalendarDays size={13} className={dashTones.sky}/>{date ? formatDate(meeting.meeting_date) : 'Not set'}</span>
        <span className="inline-flex min-w-0 items-center gap-1.5"><Clock size={13} className={dashTones.amber}/>{time}</span>
        <span className="inline-flex min-w-0 items-center gap-1.5"><UserRound size={13} className={dashTones.violet}/><span className="break-words">{meeting.mentor_name || 'Unassigned'}</span></span>
      </div>
      <div className="ml-auto flex shrink-0 justify-end">{action}</div>
      </div>
    </article>
  );
  return (
    <article className={cn(moduleCardSurface,'flex min-w-0 flex-col overflow-hidden')}>
      <header className="flex items-start gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60">
        {badge}<div className="min-w-0 flex-1"><h3 className="break-words text-base font-bold text-zinc-950 dark:text-white">{title}</h3>{next && <p className={cn('mt-0.5 text-xs',muted)}>Next meeting</p>}</div>
        <Link to={path} aria-label={`Open ${title}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-zinc-400"><ProjectRefArrowUpRight size={17}/></Link>
      </header>
      <div className="flex flex-1 flex-col gap-3 p-4">{statuses}
        <div className="border-t border-zinc-100 pt-3 dark:border-zinc-700/60">
          <InfoRow icon={CalendarDays} label="Date" filled={Boolean(date)}>{date ? formatDate(meeting.meeting_date) : 'Not set'}</InfoRow>
          <InfoRow icon={Clock} label="Time">{time}</InfoRow>
          <InfoRow icon={UserRound} label="Mentor">{meeting.mentor_name || 'Unassigned'}</InfoRow>
        </div>
      </div>
      <footer className="mt-auto flex justify-end border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60">{action}</footer>
    </article>
  );
}

function MeetingSummary({ meetings, query, studentId }) {
  const [view,setView] = useState('list');
  const [limit,setLimit] = useState(3);
  const now = new Date();
  const upcoming = meetings.filter(m => normalizeStatus(m.status) === 'scheduled' && m.meeting_date && `${m.meeting_date}T${String(m.end_time || m.start_time || '23:59').slice(0,5)}` >= `${dayKey(now)}T${now.toTimeString().slice(0,5)}`)
    .sort((a,b) => `${a.meeting_date}T${a.start_time || ''}`.localeCompare(`${b.meeting_date}T${b.start_time || ''}`));
  const scheduled = meetings.filter(m=>normalizeStatus(m.status)==='scheduled').length;
  const completed = meetings.filter(m=>normalizeStatus(m.status)==='completed').length;
  const cancelled = meetings.filter(m=>normalizeStatus(m.status)==='cancelled').length;
  const pending = meetings.filter(m=>normalizeStatus(m.status)==='scheduled' && ['pending','awaiting','awaiting response'].includes(meetingResponse(m, studentId))).length;
  const items = [
    {label:'Scheduled', count:scheduled, shade:'bg-sky-500'},
    {label:'Completed', count:completed, shade:'bg-emerald-500'},
    {label:'Cancelled', count:cancelled, shade:'bg-rose-500'},
    {label:'Other', count:Math.max(0,meetings.length-scheduled-completed-cancelled), shade:'bg-zinc-400'},
  ].filter(item=>item.label!=='Other'||item.count>0);
  return (
    <SectionCard className="dash-flat-module" title="Meeting room" icon={CalendarDays} description="Supervision and meeting invitations" action={<div className="dash-module-actions"><DashboardViewToggle view={view} onChange={setView} name="Meetings"/><ViewModule to="/app/meetings"/></div>}>
      {query.data === undefined ? <ModuleMessage query={query} empty="No meetings yet."/> : (
        <div className="space-y-3">
          {pending > 0 && <Link to="/app/meetings" className={cn(moduleCardSurface,'flex items-center justify-between gap-2 px-4 py-3 text-xs font-semibold',dashTones.amber)}><span className="flex min-w-0 items-center gap-2"><Bell size={16}/>{pending} {pending===1?'invitation needs':'invitations need'} a response</span><ArrowRight size={15}/></Link>}
          {upcoming.length ? <SmoothList className={view === 'list' ? 'dash-module-list' : 'dash-module-cards'}>{upcoming.slice(0,limit).map((meeting,index) => <DashboardMeetingCard key={meeting.id || index} meeting={meeting} studentId={studentId} view={view} next={index===0}/>)}</SmoothList> : <EmptyState icon={CalendarDays} title="No upcoming meetings" description="New meeting invitations will appear here."/>}
          <SeeMore total={upcoming.length} limit={limit} setLimit={setLimit}/>
          {meetings.length > 0 && <div className={cn(moduleCardSurface,'space-y-2 px-4 py-3')}>
            <div role="img" aria-label={items.map(item => `${item.label}: ${item.count}`).join(', ')} className="flex h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              {items.filter(item=>item.count>0).map(item=><span key={item.label} className={item.shade} style={{width:`${item.count / meetings.length * 100}%`}}/>)}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              {items.map(item=><span key={item.label} className={cn('inline-flex items-center gap-1.5',muted)}><span className={cn('h-1.5 w-1.5 rounded-full',item.shade)}/>{item.label}<strong className="font-semibold text-zinc-800 dark:text-zinc-100">{item.count}</strong></span>)}
            </div>
          </div>}
        </div>
      )}
    </SectionCard>
  );
}

function MeetingPreviewMeta({ icon: Icon, label, children, tone }) {
  return <div className="dash-preview-meta"><Icon size={15} className={cn('mt-0.5 shrink-0',tone || toneFor(Icon))} aria-hidden="true"/><span className={cn('shrink-0',muted)}>{label}</span><span className={cn('ml-auto min-w-0 break-words text-right font-medium',tone || 'text-zinc-700 dark:text-zinc-300')}>{children}</span></div>;
}

/* Group list and card presentation — copied from StudentGroupsPage.
   Dashboard keeps its own cached, per-visible-group detail query. */
const GROUP_ICON_BASE = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/researchFlowIcons`;

function solidIcon(file, path, rule = 'evenodd', accent = '') {
  return function SolidIcon({size = 16, className, style, ...props}) {
    const [status, setStatus] = useState('loading');
    const url = GROUP_ICON_BASE + '/' + file;
    return (
      <span {...props} aria-hidden="true" className={cn('rf-group-glyph shrink-0',className)}
        style={{display:'inline-grid',width:size,height:size,gridTemplate:'100% / 100%',verticalAlign:'middle',...style}}>
        {status !== 'error' && <img src={url} alt="" draggable={false} width={size} height={size}
          onLoad={() => setStatus('loaded')} onError={() => setStatus('error')}
          style={{gridArea:'1 / 1',width:'100%',height:'100%',opacity:0,pointerEvents:'none'}} />}
        {status === 'loaded' ? <span style={{gridArea:'1 / 1',width:'100%',height:'100%',backgroundColor:'currentColor',
          mask: 'url("' + url + '") center / contain no-repeat', WebkitMask: 'url("' + url + '") center / contain no-repeat',transform:'scale(1.10)'}}/>
          : <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={{gridArea:'1 / 1'}}><path d={path} fillRule={rule} clipRule={rule}/>{accent && <path d={accent} fillRule="evenodd" clipRule="evenodd" opacity=".48"/>}</svg>}
      </span>
    );
  };
}

const SolidGroupsIcon = solidIcon('rf-users.png', 'M12 2.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5.5 19a6.5 6.5 0 0 1 13 0v1.4a1.35 1.35 0 0 1-1.35 1.35H6.85A1.35 1.35 0 0 1 5.5 20.4Z', 'evenodd', 'M4.45 5.5a3.05 3.05 0 1 0 .01 6.1 3.05 3.05 0 0 0-.01-6.1ZM19.55 5.5a3.05 3.05 0 1 0 .01 6.1 3.05 3.05 0 0 0-.01-6.1ZM4.4 13a4.7 4.7 0 0 0-4.2 4.7v1.2c0 .72.58 1.3 1.3 1.3h2.3V19a8.2 8.2 0 0 1 1.9-5.25ZM19.6 13a4.7 4.7 0 0 1 4.2 4.7v1.2c0 .72-.58 1.3-1.3 1.3h-2.3V19a8.2 8.2 0 0 0-1.9-5.25Z');
const SolidCheckCircleIcon = solidIcon('rf-check-circle.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.26 7.62-6.1 6.35a1.24 1.24 0 0 1-1.76.02l-2.9-2.9a1.25 1.25 0 0 1 1.77-1.77l1.98 1.99 5.2-5.42a1.25 1.25 0 1 1 1.81 1.73Z', 'evenodd', '');
const SolidClockIcon = solidIcon('rf-clock.png', 'M12 3.2a8.8 8.8 0 1 0 8.8 8.8A8.81 8.81 0 0 0 12 3.2Zm0 2.6a6.2 6.2 0 1 1 0 12.4 6.2 6.2 0 0 1 0-12.4Zm-1.3 1.1a1.3 1.3 0 0 1 2.6 0v4.45l3.15 2a1.3 1.3 0 0 1-1.39 2.2L11.3 13.2a1.3 1.3 0 0 1-.6-1.1Z', 'evenodd', 'M12 1a11 11 0 0 1 11 11h-2.1A8.9 8.9 0 0 0 12 3.1Z');
const SolidShieldCheckIcon = solidIcon('rf-shield-check.png', 'M12 2.3 20.5 6v5.3c0 5-3.2 9-8.5 11-5.3-2-8.5-6-8.5-11V6Zm4.65 7.4a1.2 1.2 0 0 0-1.7.05l-4.05 4.18-1.89-1.9a1.2 1.2 0 1 0-1.7 1.7l2.76 2.76a1.2 1.2 0 0 0 1.72-.02l4.91-5.08a1.2 1.2 0 0 0-.05-1.69Z', 'evenodd', '');
const SolidSupervisorIcon = solidIcon('rf-faculty.png', 'M7.1 7.4c0-3.15 2-5.3 4.9-5.3 3.2 0 4.9 2.3 4.9 5.1v1.1H15v-1l-1.9-1.5-4.2 1.6v.9H7.1Zm1.25 1.8h2.9v1.7h1.5V9.2h2.9v2.1c0 2.17-1.6 3.7-3.65 3.7s-3.65-1.53-3.65-3.7ZM4.2 21.7v-2a5.6 5.6 0 0 1 4.5-5.5l2.1 2.2L9.7 20l2.3 1.7H4.2Zm15.6 0H12l2.3-1.7-1.1-3.6 2.1-2.2a5.6 5.6 0 0 1 4.5 5.5Z', 'evenodd', 'M11.2 16.9h1.6l.8 2.8-1.6 1.4-1.6-1.4ZM6.4 8.2h4.3v1.1h2.6V8.2h4.3v2.3h-4.3V10h-2.6v.5H6.4Z');
const SolidGraduationIcon = solidIcon('rf-graduation-cap.png', 'M12 2.8 23 7.9 12 13 2.9 8.8v5.8a1.05 1.05 0 0 1-2.1 0V8.2L0 7.9ZM6 12.3l6 2.8 6-2.8v4.1c0 2.15-2.7 4.15-6 4.15s-6-2-6-4.15Z', 'evenodd', 'M12 13l6-2.8v2.1l-6 2.8-6-2.8v-2.1Z');
const SolidBookIcon = solidIcon('rf-book-open.png', 'M2.3 4.3c3.7-1.2 6.6-.4 8.65 1.35v14.1C8.5 18.1 5.7 17.8 2.3 18.8Zm19.4 0c-3.7-1.2-6.6-.4-8.65 1.35v14.1c2.45-1.65 5.25-1.95 8.65-.95ZM4.5 7.75v1.4c1.65-.23 3.12.01 4.25.65V8.3c-1.35-.6-2.77-.77-4.25-.55Zm10.75.55v1.5c1.13-.64 2.6-.88 4.25-.65v-1.4c-1.48-.22-2.9-.05-4.25.55Z', 'evenodd', 'M2.3 20.3c3.4-1.05 6.2-.7 9.7 1.4 3.5-2.1 6.3-2.45 9.7-1.4V22c-3.5-1-6.3-.7-9.7 1.1C8.6 21.3 5.8 21 2.3 22Z');
const SolidCalendarIcon = solidIcon('rf-deadline.png', 'M4.3 2h2.4v20H4.3Zm3.8 2.3c2.5-1.4 4.7-.3 6.5.2 1.6.45 3.2.4 5.1-.65v10.4c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z', 'evenodd', 'M8.1 14.75c1.9-1.4 4.2-.35 6 .15 1.9.55 3.7.35 5.6-.65v2.1c-1.9 1-3.7 1.2-5.6.65-1.8-.5-4.1-1.55-6-.15Z');
const SolidSessionIcon = solidIcon('rf-calendar.png', 'M7 2a1.25 1.25 0 0 1 1.25 1.25v1.5h7.5v-1.5a1.25 1.25 0 1 1 2.5 0v1.5h1.5A2.25 2.25 0 0 1 22 7v2.3H2V7a2.25 2.25 0 0 1 2.25-2.25h1.5v-1.5A1.25 1.25 0 0 1 7 2ZM2 11h20v8.6a2.4 2.4 0 0 1-2.4 2.4H4.4A2.4 2.4 0 0 1 2 19.6Zm4 2.5v2.7h2.7v-2.7Zm4.65 0v2.7h2.7v-2.7Zm4.65 0v2.7H18v-2.7ZM6 18v2h2.7v-2Zm4.65 0v2h2.7v-2Z', 'evenodd', '');
const SolidAcademicYearIcon = solidIcon('rf-layers.png', 'M12 2.3 22 7.1 12 12 2 7.1ZM2 15.1l10 5 10-5v2.6l-10 5-10-5Z', 'evenodd', 'M2 9.8l10 5 10-5v2.6l-10 5-10-5Z');
const SolidRefreshIcon = solidIcon('rf-refresh.png', 'M12 2.8a9.2 9.2 0 0 1 7.1 3.3V3.8h2.7v7h-7V8.1h2.8A6.5 6.5 0 0 0 5.6 10.5H2.85A9.2 9.2 0 0 1 12 2.8ZM21.15 13.5A9.2 9.2 0 0 1 4.9 17.9v2.3H2.2v-7h7v2.7H6.4a6.5 6.5 0 0 0 12-2.4Z', 'evenodd', '');
const SolidArrowUpRightIcon = solidIcon('rf-arrow-up-right.png', 'M6 3h13a2 2 0 0 1 2 2v13a1.5 1.5 0 1 1-3 0V8.12L5.6 20.5 3.5 18.4 15.88 6H6a1.5 1.5 0 0 1 0-3Z', 'evenodd', '');
const SolidDeclinedIcon = solidIcon('rf-status-declined.png', 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2ZM8.65 6.9 12 10.25l3.35-3.35 1.75 1.75L13.75 12l3.35 3.35-1.75 1.75L12 13.75 8.65 17.1 6.9 15.35 10.25 12 6.9 8.65Z', 'evenodd', '');
const SolidSubmittedIcon = solidIcon('rf-status-submitted.png', 'M21.7 2.4 2.1 10.5c-1.2.48-1.1 1.8.2 2.05l6.6 1.45 9-7.7-6.7 9.5 1.6 5.3c.32 1.05 1.55 1.1 2 .08l8-17.3c.47-1.08-.14-1.93-1.1-1.48Z', 'evenodd', 'M9 14.5 8.7 20l3.1-3.5Z');
const SolidWarningIcon = solidIcon('rf-expired-warning.png', 'M10.2 3.45a2.08 2.08 0 0 1 3.6 0l9.05 15.7A1.95 1.95 0 0 1 21.16 22H2.84a1.95 1.95 0 0 1-1.69-2.85Zm.45 5.9v4.4a1.35 1.35 0 1 0 2.7 0v-4.4a1.35 1.35 0 1 0-2.7 0Zm1.35 6.8a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9Z', 'evenodd', '');
const SolidReviewIcon = solidIcon('rf-review.png', 'M5.05 4H8v3h8V4h2.95A2.05 2.05 0 0 1 21 6.05v13.9A2.05 2.05 0 0 1 18.95 22H5.05A2.05 2.05 0 0 1 3 19.95V6.05A2.05 2.05 0 0 1 5.05 4Zm2.25 8.3v2h2v-2Zm4.1 0v2h5.3v-2Zm-4.1 4.2v2h2v-2Zm4.1 0v2h5.3v-2Z', 'evenodd', 'M9 2h6a1.3 1.3 0 0 1 1.3 1.3V6H7.7V3.3A1.3 1.3 0 0 1 9 2Z');

/* Projects page glyphs: same shared PNG filenames and filled SVG fallbacks. */
const ProjectRefFileEdit = solidIcon('rf-project-draft.png', 'M4 2h10l5 5v3h-3V8h-4V4H6v16h3v2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm13 9 4 4-6 6-5 1 1-5Zm2-2 1-1 4 4-1 1Z');
const ProjectRefSend = solidIcon('rf-status-submitted.png', 'M2 3 23 12 2 21l2-7 11-2L4 10z');
const ProjectRefLock = solidIcon('rf-lock.png', 'M7 9V6a5 5 0 1 1 10 0v3h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Zm2 0h6V6a3 3 0 1 0-6 0Zm3 4a2 2 0 0 0-1 3.7V19h2v-2.3a2 2 0 0 0-1-3.7Z');
const ProjectRefReviewIcon = solidIcon('rf-review.png', 'M8 3h8a1.5 1.5 0 0 1 1.5 1.5V5h1.25A2.75 2.75 0 0 1 21.5 7.75v12A2.75 2.75 0 0 1 18.75 22H5.25A2.75 2.75 0 0 1 2.5 19.75v-12A2.75 2.75 0 0 1 5.25 5H6.5v-.5A1.5 1.5 0 0 1 8 3Zm.5 2v2h7V5h-7Zm7.85 5.75a1 1 0 0 0-1.42 0l-4.05 4.05-1.9-1.9a1 1 0 1 0-1.41 1.42l2.6 2.61a1 1 0 0 0 1.42 0l4.76-4.76a1 1 0 0 0 0-1.42Z');
const ProjectRefPendingIcon = solidIcon('rf-status-pending.png', 'M6 2.5h12a1.15 1.15 0 0 1 .2 2.28v.97c0 2.7-1.35 4.64-3.66 6.25 2.31 1.61 3.66 3.55 3.66 6.25v.97A1.15 1.15 0 0 1 18 21.5H6a1.15 1.15 0 0 1-.2-2.28v-.97c0-2.7 1.35-4.64 3.66-6.25C7.15 10.39 5.8 8.45 5.8 5.75v-.97A1.15 1.15 0 0 1 6 2.5Zm1.9 3.25c0 1.65.85 2.95 2.55 4.15L12 11l1.55-1.1c1.7-1.2 2.55-2.5 2.55-4.15v-1H7.9v1Zm.25 12.55v.95h7.7v-.95c0-1.35-.85-2.6-2.25-3.6L12 13.6l-1.6 1.1c-1.4 1-2.25 2.25-2.25 3.6Z');
const ProjectRefChangesRequestedIcon = solidIcon('rf-status-changes.png', 'M4.75 3.25h9.5L19 8v2.5h-2V9h-4.75V5.25h-7v13.5h4v2h-4.5A2.5 2.5 0 0 1 2.25 18.25V5.75a2.5 2.5 0 0 1 2.5-2.5ZM15.35 13a4.7 4.7 0 0 1 5.25 1.05V12.5a.9.9 0 0 1 1.8 0v4.2h-4.2a.9.9 0 0 1 0-1.8h1.05a2.95 2.95 0 0 0-4.23 4.08 2.95 2.95 0 0 0 4.65-.78.9.9 0 0 1 1.62.78 4.75 4.75 0 1 1-5.94-5.98Z');
const ProjectRefDeclinedIcon = solidIcon('rf-status-declined.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm3.54 6.22a1 1 0 0 0-1.42 0L12 10.59 9.88 8.47a1 1 0 0 0-1.42 1.42L10.59 12l-2.13 2.12a1 1 0 1 0 1.42 1.42L12 13.41l2.12 2.13a1 1 0 0 0 1.42-1.42L13.41 12l2.13-2.12a1 1 0 0 0 0-1.41Z');
const ProjectRefArchiveIcon = solidIcon('rf-archive.png', 'M4 3h16a2 2 0 0 1 2 2v3H2V5a2 2 0 0 1 2-2Zm-.5 7h17v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9ZM9 13a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2H9Z');
const ProjectRefBriefcaseBusiness = solidIcon('rf-project-type.png', 'M9 2h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3V4a2 2 0 0 1 2-2Zm0 2v2h6V4ZM4 12v2h7v2h2v-2h7v-2Z');
const ProjectRefCalendarDays = solidIcon('rf-calendar.png', 'M7.5 2.25a1 1 0 0 1 1 1V4.5h7V3.25a1 1 0 1 1 2 0V4.5h1.25A2.75 2.75 0 0 1 21.5 7.25v11.5a2.75 2.75 0 0 1-2.75 2.75H5.25A2.75 2.75 0 0 1 2.5 18.75V7.25A2.75 2.75 0 0 1 5.25 4.5H6.5V3.25a1 1 0 0 1 1-1ZM4.75 9.75v9c0 .28.22.5.5.5h13.5a.5.5 0 0 0 .5-.5v-9H4.75Zm3 2.5a1 1 0 0 1 1-1h2.5a1 1 0 0 1 1 1v2.5a1 1 0 0 1-1 1h-2.5a1 1 0 0 1-1-1v-2.5Z');
const ProjectRefArrowUpRight = solidIcon('rf-arrow-up-right.png', 'M7.5 5.25a1.25 1.25 0 0 0 0 2.5h6.98l-8.1 8.1a1.25 1.25 0 1 0 1.77 1.77l8.1-8.1v6.98a1.25 1.25 0 1 0 2.5 0V6.5c0-.69-.56-1.25-1.25-1.25H7.5Z');
const ProjectRefCopy = solidIcon('rf-copy.png', 'M10.5 2.75h8a2.75 2.75 0 0 1 2.75 2.75v8a2.75 2.75 0 0 1-2.75 2.75h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.75-2.75ZM5.25 7.9v5.6a5.25 5.25 0 0 0 5.25 5.25h5.6a2.75 2.75 0 0 1-2.6 2.5h-8a2.75 2.75 0 0 1-2.75-2.75v-8a2.75 2.75 0 0 1 2.5-2.6Z');
const ProjectRefCheck = solidIcon('rf-check.png', 'M20.2 5.8a1.4 1.4 0 0 1 0 1.98l-9.9 9.9a1.4 1.4 0 0 1-1.98 0l-4.5-4.5a1.4 1.4 0 0 1 1.98-1.98l3.51 3.51 8.91-8.91a1.4 1.4 0 0 1 1.98 0Z');
const ProjectRefFlag = solidIcon('rf-deadline.png', 'M3 2h2v2h16l-3 5 3 5H5v8H3Z');
const ProjectRefFolderOpen = solidIcon('rf-projects.png', 'M5 3.5A2.75 2.75 0 0 0 2.25 6.25v11.5A2.75 2.75 0 0 0 5 20.5h14a2.75 2.75 0 0 0 2.75-2.75V8.75A2.75 2.75 0 0 0 19 6h-6.38l-1.41-1.69A2.25 2.25 0 0 0 9.48 3.5H5Zm3.25 7.25a.9.9 0 0 0 0 1.8h7.5a.9.9 0 1 0 0-1.8h-7.5Zm0 3.75a.9.9 0 0 0 0 1.8h4.5a.9.9 0 1 0 0-1.8h-4.5Z');
const ProjectRefUsers = solidIcon('rf-users.png', 'M9 11.25a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm7.75 0a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM2.25 18.5c0-3.04 2.91-5.5 6.75-5.5s6.75 2.46 6.75 5.5v.25A1.5 1.5 0 0 1 14.25 20.25h-10.5a1.5 1.5 0 0 1-1.5-1.5v-.25Zm14.58 1.75c.56-.41.92-1.06.92-1.78v-.22c0-1.64-.81-3.11-2.1-4.12.35-.08.72-.13 1.1-.13 2.9 0 5.25 1.94 5.25 4.33v.42a1.5 1.5 0 0 1-1.5 1.5h-3.67Z');
const ProjectRefGraduationCap = solidIcon('rf-graduation-cap.png', 'M11.45 3.22a1.35 1.35 0 0 1 1.1 0l9 4.05a1.1 1.1 0 0 1 0 2l-9 4.05a1.35 1.35 0 0 1-1.1 0l-6.7-3.01v4.44a1 1 0 1 1-2 0V9.41l-.3-.14a1.1 1.1 0 0 1 0-2l9-4.05ZM6.25 12.95l4.48 2.02a3.1 3.1 0 0 0 2.54 0l4.48-2.02v3.3c0 2.13-2.62 3.75-5.75 3.75s-5.75-1.62-5.75-3.75v-3.3Z');
const ProjectRefHash = solidIcon('rf-hash.png', 'M8 3h3l-1 5h5l1-5h3l-1 5h3v3h-4l-1 3h4v3h-5l-1 4h-3l1-4H7l-1 4H3l1-4H2v-3h3l1-3H3V8h4Zm1 8-1 3h5l1-3Z');
const ProjectRefCheckCircle2 = solidIcon('rf-check-circle.png', 'M12 2.25c-5.38 0-9.75 4.37-9.75 9.75s4.37 9.75 9.75 9.75 9.75-4.37 9.75-9.75S17.38 2.25 12 2.25Zm4.53 8.03a1 1 0 0 0-1.42-1.4l-4.21 4.25-1.76-1.76a1 1 0 1 0-1.42 1.42l2.47 2.47a1 1 0 0 0 1.42 0l4.92-4.98Z');
const ProjectRefLayoutGrid = solidIcon('rf-view-grid.png', 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z');
const ProjectRefList = solidIcon('rf-view-list.png', 'M2 5h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7zm-5 6h3v3H2zm5 0h15v3H7z');

const referenceGroupCard =
  'groups-card min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none sm:rounded-[34px]';

const referenceGroupIconBox =
  'groups-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-700/80 dark:text-zinc-300';

const referenceGroupButtonBase =
  'inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm';

const referenceGroupOpenButton = cn(
  referenceGroupButtonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]',
);


const acceptedStatuses = ['approved', 'accepted', 'accepted_final', 'final_approved', 'approved_final'];
const completedStatuses = ['completed', ...acceptedStatuses];

function getGroupName(group) {
  return group.name || group.group_name || group.title || group.project_title || 'Untitled Group';
}
function getGroupId(group) {
  const id = group.id ?? group.group_id ?? group._id ?? null;
  return id === '' ? null : id;
}
function getStatus(group) {
  return String(group.submission_status || group.status || group.state || 'active')
    .toLowerCase().trim().replace(/[\s-]+/g, '_');
}
function getGroupLifecycleStatus(group) {
  return String(group.status || group.state || 'active')
    .toLowerCase().trim().replace(/[\s-]+/g, '_');
}
function getSupervisor(group) {
  const faculty = group.faculty || group.supervisor || group.faculty_name || group.supervisor_name ||
    group.mentor || group.coordinator_name || group.faculty_details || group.assigned_faculty;
  if (typeof faculty === 'string') return faculty.trim() || 'Not assigned';
  return faculty?.full_name || faculty?.name || faculty?.display_name || faculty?.coordinator_name || faculty?.email || 'Not assigned';
}
function getBranch(group) {
  const branch = group.branch || group.department || group.stream || group.discipline || '';
  return typeof branch === 'object' && branch ? branch.name || branch.code || '' : branch;
}
function getSemester(group) {
  const sem = group.semester ?? group.sem;
  if (sem === null || sem === undefined || sem === '') return null;
  return String(sem).replace(/^semester\s*/i, '').trim();
}
function getSession(group) {
  return group.session_year || group.academic_session || group.session || group.academicSession || '';
}
function getAcademicYear(group) {
  return group.academic_year || group.academicYear || group.year || '';
}
function getDeadline(group) {
  return group.submission_deadline || group.deadline || group.due_date || group.ends_at || group.end_date || null;
}
function getUpdatedAt(group) {
  return group.updated_at || group.updatedAt || group.last_updated || group.modified_at || group.created_at || group.createdAt || null;
}
function isDeadlineExpired(deadline) {
  if (!deadline) return false;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return false;
  if (typeof deadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(deadline)) date.setHours(23, 59, 59, 999);
  return date.getTime() < Date.now();
}
function getDeadlineInfo(group) {
  const deadline = getDeadline(group);
  if (!deadline) return null;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;

  if (isDeadlineExpired(deadline)) return { label: 'Expired', dateLabel: formatDate(deadline), tone: 'expired', expired: true };

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.round((dueDay - today) / 86400000);

  if (days === 0) return { label: 'Due today', dateLabel: formatDate(deadline), tone: 'today', expired: false };
  if (days === 1) return { label: 'Due tomorrow', dateLabel: formatDate(deadline), tone: 'soon', expired: false };

  return {
    label: days <= 7 ? `Due in ${days} days` : formatDate(deadline),
    dateLabel: days <= 7 ? formatDate(deadline) : null,
    tone: days <= 7 ? 'soon' : 'normal',
    expired: false,
  };
}

const deadlineToneText = {
  expired: 'text-rose-600 dark:text-rose-400',
  today: 'text-rose-600 dark:text-rose-400',
  soon: 'text-amber-600 dark:text-amber-400',
  normal: 'text-zinc-600 dark:text-zinc-300',
};

/* -------------------------------------------------------
   Components
------------------------------------------------------- */

const groupStatusTones = {
  green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  gray: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400',
};

function groupStatusTone(status) {
  if (['expired', 'rejected', 'edit_declined', 'cancelled', 'declined'].includes(status)) return 'rose';
  if (['active', 'editing_available', ...completedStatuses].includes(status)) return 'green';
  if (['waiting_for_project_approval', 'waiting_for_resubmission_approval', 'pending', 'under_review', 'approval_requested'].includes(status)) return 'amber';
  if (['submitted', 'scheduled', 'in_progress'].includes(status)) return 'blue';
  return 'gray';
}

function GroupReferenceStatusBadge({ status }) {
  const labels = {
    waiting_for_project_approval: 'Waiting for Project Approval',
    waiting_for_resubmission_approval: 'Waiting for Resubmit Approval',
    editing_available: 'Editing available',
    edit_declined: 'Edit request declined',
    not_submitted: 'Not Submitted',
    not_requested: 'Not Requested',
  };
  const label = labels[status] || (acceptedStatuses.includes(status) ? 'Accepted' : String(status || 'Not specified').split(/[_\s-]+/).filter(Boolean).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
  return <span className={cn('inline-flex w-fit max-w-full items-center justify-center gap-1.5 rounded-full px-2.5 py-1 text-center text-xs font-semibold leading-4', groupStatusTones[groupStatusTone(status)])}>{status === 'submitted' && <SolidSubmittedIcon size={13} className="shrink-0" />}{status === 'expired' && <SolidWarningIcon size={13} className="shrink-0" />}{label}</span>;
}


function GroupReferenceInfoRow({ icon: IconComp, label, children, filled = true, tone = 'text-sky-600 dark:text-sky-400' }) {
  return (
    <div className="grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-center gap-3 py-1.5 text-sm">
      <span className="inline-flex min-w-0 items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
        <IconComp size={15} className={cn('shrink-0',filled?tone:'text-zinc-400 dark:text-zinc-500')} />
        <span className="break-words">{label}</span>
      </span>
      <span className="min-w-0 break-words text-right text-xs font-semibold text-zinc-800 dark:text-zinc-100 sm:text-sm">{children}</span>
    </div>
  );
}

function GroupReferenceSubmissionActions({ group, id, name, status, isExpired, groupPath, onRetry, retrying, revisionUnknown = false }) {
  const hasAcceptedSubmission = Boolean(group.submission_status) && acceptedStatuses.includes(status);
  const hasRejectedSubmission = Boolean(group.submission_status) && status === 'rejected';
  const hasSubmittedProject =
    Boolean(group.submission_status) && ['submitted', 'under_review', 'approval_requested'].includes(status);

  const revisionStatus = String(group.submission_resubmission_status || '').trim().toLowerCase();
  const resubmissionApproved = hasSubmittedProject && ['approved', 'accepted'].includes(revisionStatus);
  const resubmissionRejected = hasSubmittedProject && revisionStatus === 'rejected';
  const awaitingEditApproval = hasSubmittedProject && ['pending', 'requested', 'resubmission_requested'].includes(revisionStatus);
  const awaitingProjectReview = hasSubmittedProject && ['approval_requested', 'under_review'].includes(status);

  if (hasAcceptedSubmission || hasRejectedSubmission || hasSubmittedProject) {
    const canRequestApproval =
      hasSubmittedProject &&
      !revisionUnknown &&
      !awaitingProjectReview &&
      !awaitingEditApproval &&
      !resubmissionApproved &&
      !resubmissionRejected;

    const statusChip = (
      <span
        className={cn(
          'inline-flex h-11 w-full min-w-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold sm:px-4 sm:text-sm',
          groupStatusTones[hasAcceptedSubmission ? 'green' : hasRejectedSubmission ? 'rose' : 'blue'],
        )}
      >
        {hasAcceptedSubmission ? <SolidCheckCircleIcon size={15} className="shrink-0" /> : hasRejectedSubmission ? <SolidDeclinedIcon size={15} className="shrink-0" /> : <SolidSubmittedIcon size={15} className="shrink-0" />}
        <span>
          {hasAcceptedSubmission ? 'Accepted' : hasRejectedSubmission ? 'Rejected' : 'Submitted'}
        </span>
      </span>
    );

    if (id == null) return statusChip;

    return (
      <div className="min-w-0 space-y-2">
        <div className="groups-submission-buttons items-center">
          {statusChip}
          <Link
            to={groupPath}
            aria-label={`View submission for ${name}`}
            className={cn(referenceGroupOpenButton, 'min-h-11 w-full min-w-0 px-2.5 py-2 text-center text-xs leading-tight')}
          >
            <span>View Submission</span>
            <SolidArrowUpRightIcon size={15} className="shrink-0" />
          </Link>
        </div>

        {hasSubmittedProject && revisionUnknown && (
          <button type="button" onClick={onRetry} disabled={retrying} className={cn(referenceGroupButtonBase, 'min-h-10 w-full bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200')}>
            {retrying ? <RunningRabbit size={24} running eyeColor="currentColor"/> : <><SolidRefreshIcon size={15}/>Retry approval status</>}
          </button>
        )}
        {canRequestApproval && (
          <Link
            to={`${groupPath}#request-approval`}
            className="inline-flex h-10 w-full min-w-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-zinc-200 bg-zinc-50 px-4 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800/90 dark:text-zinc-200 dark:hover:bg-zinc-700/80"
          >
            <SolidReviewIcon size={15} className="shrink-0" />
            <span>Request for Approval</span>
          </Link>
        )}
      </div>
    );
  }

  if (group.submission_status_unavailable) {
    return (
      <button type="button" onClick={onRetry} disabled={retrying} className={cn(referenceGroupButtonBase, 'h-11 w-full min-w-0 whitespace-nowrap bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200')}>
        {retrying ? <RunningRabbit size={24} running eyeColor="currentColor"/> : <><SolidRefreshIcon size={16} className="shrink-0" /><span>Retry status</span></>}
      </button>
    );
  }

  if (isExpired) {
    return (
      <span
        aria-disabled="true"
        className="inline-flex h-11 w-full min-w-0 cursor-not-allowed select-none items-center justify-center gap-2 whitespace-nowrap rounded-full bg-rose-50 px-4 text-sm font-semibold text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
      >
        <SolidWarningIcon size={16} className="shrink-0" />
        <span>Expired</span>
      </span>
    );
  }

  if (id !== null) {
    return (
      <Link to={groupPath} aria-label={`Open group ${name}`} className={cn(referenceGroupOpenButton, 'h-11 w-full min-w-0 whitespace-nowrap')}>
        <span>Open Group</span>
        <SolidArrowUpRightIcon size={15} className="shrink-0" />
      </Link>
    );
  }

  return (
    <span className="inline-flex h-11 w-full min-w-0 cursor-not-allowed select-none items-center justify-center whitespace-nowrap rounded-full border border-zinc-200 px-4 text-sm font-semibold text-zinc-400 dark:border-zinc-700 dark:text-zinc-500">
      <span>Open Group</span>
    </span>
  );
}

function GroupReferenceCard({ group, retrying, view, onRetry, revisionUnknown = false }) {
  const id = getGroupId(group);
  const name = getGroupName(group);
  const status = getStatus(group);
  const groupLifecycle = getGroupLifecycleStatus(group);
  const supervisor = getSupervisor(group);
  const deadline = getDeadlineInfo(group);
  const updatedAt = getUpdatedAt(group);
  const branch = getBranch(group);
  const semester = getSemester(group);
  const session = getSession(group);
  const academicYear = getAcademicYear(group);

  const isExpired = groupLifecycle === 'expired' || deadline?.expired === true;
  const isGroupClosed = ['closed', 'archived', 'cancelled', 'inactive'].includes(groupLifecycle);
  const isGroupActive = !isExpired && !isGroupClosed;

  const hasAcceptedSubmission = Boolean(group.submission_status) && acceptedStatuses.includes(status);
  const hasRejectedSubmission = Boolean(group.submission_status) && status === 'rejected';
  const hasSubmittedProject =
    Boolean(group.submission_status) && ['submitted', 'under_review', 'approval_requested'].includes(status);

  const revisionStatus = String(group.submission_resubmission_status || '').trim().toLowerCase();
  const resubmissionApproved = hasSubmittedProject && ['approved', 'accepted'].includes(revisionStatus);
  const resubmissionRejected = hasSubmittedProject && revisionStatus === 'rejected';
  const awaitingEditApproval = hasSubmittedProject && ['pending', 'requested', 'resubmission_requested'].includes(revisionStatus);

  // Top card badge: sirf group ka status (Active / Expired / Closed)
  const headerBadgeStatus = isExpired
    ? 'expired'
    : isGroupActive
    ? 'active'
    : groupLifecycle;

  const finalApprovalStatus = group.submission_status_unavailable
    ? 'unavailable'
    : hasAcceptedSubmission ? 'accepted'
    : hasRejectedSubmission ? 'rejected'
    : hasSubmittedProject ? 'waiting_for_project_approval'
    : 'not_submitted';

  const showResubmissionApproval = !hasAcceptedSubmission;
  const editApprovalStatus = group.submission_status_unavailable || (hasSubmittedProject && revisionUnknown)
    ? 'unavailable'
    : awaitingEditApproval ? 'waiting_for_resubmission_approval'
    : resubmissionApproved ? 'editing_available'
    : resubmissionRejected ? 'edit_declined'
    : 'not_requested';

  const groupPath = `/app/groups/${encodeURIComponent(id)}`;
  const description = group.description || group.short_description || group.project_description || '';

  const actions = <GroupReferenceSubmissionActions group={group} id={id} name={name} status={status} isExpired={isExpired} groupPath={groupPath} retrying={retrying} onRetry={onRetry} revisionUnknown={revisionUnknown} />;
  const folder = <span className={cn(referenceGroupIconBox, 'h-11 w-11', groupStatusTones[groupStatusTone(headerBadgeStatus)])}><SolidGroupsIcon size={21}/></span>;
  const title = <div className="min-w-0 flex-1"><h3 className="break-words text-sm font-bold text-zinc-950 dark:text-white">{name}</h3><p className={cn('mt-0.5 truncate text-xs',muted)}>{description || supervisor}</p></div>;
  const approvals = <><GroupReferenceStatusBadge status={finalApprovalStatus}/>{showResubmissionApproval && editApprovalStatus !== 'not_requested' && <GroupReferenceStatusBadge status={editApprovalStatus}/>}</>;
  if (view === 'list') return (
    <article className={cn(referenceGroupCard, 'groups-reference-list-item flex flex-col gap-2.5 p-4 !border-0 !shadow-none lg:flex-row lg:items-center')}>
      <div className="flex min-w-0 flex-1 items-center gap-4">{folder}{title}</div>
      <div className="groups-reference-list-content flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center lg:justify-end">
        <div className="flex flex-wrap items-center gap-2"><GroupReferenceStatusBadge status={headerBadgeStatus}/>{approvals}</div>
        <span className={cn('inline-flex items-center gap-1.5 text-xs',muted)}><SolidCalendarIcon size={13} className={deadline ? "text-amber-600 dark:text-amber-400" : "text-zinc-400 dark:text-zinc-500"}/>{deadline?.dateLabel || deadline?.label || 'No deadline'}</span>
        <div className="groups-row-actions border-t border-zinc-100 pt-2 dark:border-zinc-800 lg:border-0 lg:pt-0">{actions}</div>
      </div>
    </article>
  );
  return (
    <article className={cn(referenceGroupCard, 'groups-detail-card flex min-w-0 flex-col overflow-hidden !border-0 !shadow-none')}>
      <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">{folder}<h3 className="break-words text-base font-bold text-zinc-950 dark:text-white">{name}</h3></div>
        <SolidArrowUpRightIcon size={17} className="mt-1 shrink-0 text-zinc-400"/>
      </div>
      <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-2"><GroupReferenceStatusBadge status={headerBadgeStatus}/></div>
        {description && <p className={cn('mt-3 line-clamp-3 break-words text-sm leading-6',muted)}>{description}</p>}
        <div className="mt-3.5 border-t border-zinc-100 pt-3.5 dark:border-zinc-700/60">
          <GroupReferenceInfoRow icon={SolidSupervisorIcon} label="Supervisor" tone="text-violet-600 dark:text-violet-400" filled={supervisor !== 'Not assigned'}>{supervisor}</GroupReferenceInfoRow>
          {branch && <GroupReferenceInfoRow icon={SolidBookIcon} label="Branch" tone="text-orange-600 dark:text-orange-400">{branch}</GroupReferenceInfoRow>}
          {semester && <GroupReferenceInfoRow icon={SolidGraduationIcon} label="Semester" tone="text-indigo-600 dark:text-indigo-400">{semester}</GroupReferenceInfoRow>}
          {session && <GroupReferenceInfoRow icon={SolidSessionIcon} label="Session" tone="text-sky-600 dark:text-sky-400">{session}</GroupReferenceInfoRow>}
          {academicYear && <GroupReferenceInfoRow icon={SolidAcademicYearIcon} label="Academic year" tone="text-teal-600 dark:text-teal-400">{academicYear}</GroupReferenceInfoRow>}
          <GroupReferenceInfoRow icon={SolidCalendarIcon} label="Deadline" tone="text-amber-600 dark:text-amber-400" filled={!!deadline}>{deadline?.dateLabel || deadline?.label || 'No deadline set'} {deadline && deadline.dateLabel && <span className={cn("ml-1", deadlineToneText[deadline.tone])}>{deadline.label}</span>}</GroupReferenceInfoRow>
          {updatedAt && <GroupReferenceInfoRow icon={SolidClockIcon} label="Updated" tone="text-cyan-600 dark:text-cyan-400">{formatDate(updatedAt)}</GroupReferenceInfoRow>}
          <GroupReferenceInfoRow icon={SolidShieldCheckIcon} label="Final approval" filled={!group.submission_status_unavailable && finalApprovalStatus !== 'not_submitted'} tone={finalApprovalStatus === 'rejected' ? 'text-rose-600 dark:text-rose-400' : finalApprovalStatus === 'accepted' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}><GroupReferenceStatusBadge status={finalApprovalStatus}/></GroupReferenceInfoRow>
          {showResubmissionApproval && <GroupReferenceInfoRow icon={SolidReviewIcon} label="Resubmission" filled={editApprovalStatus !== 'not_requested' && editApprovalStatus !== 'unavailable'} tone="text-purple-600 dark:text-purple-400"><GroupReferenceStatusBadge status={editApprovalStatus}/></GroupReferenceInfoRow>}
        </div>
      </div>
      <footer className="mt-auto min-h-16 shrink-0 border-t border-zinc-100 bg-white px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-900 sm:px-5">{actions}</footer>
    </article>
  );
}


function DashboardGroupCard({ group: sourceGroup, view = "grid", userId }) {
  const id = sourceGroup.id ?? sourceGroup.group_id ?? sourceGroup._id ?? null;
  const path = id != null && id !== '' ? `/app/groups/${encodeURIComponent(id)}` : null;
  const pendingStatuses = ['submitted', 'under review', 'approval requested', 'in review', 'awaiting approval'];
  const hasStatus = Object.prototype.hasOwnProperty.call(sourceGroup, 'submission_status') && !sourceGroup.submission_status_unavailable;
  const hasRevision = Object.prototype.hasOwnProperty.call(sourceGroup, 'submission_resubmission_status');
  const needsDetail = !hasStatus || (pendingStatuses.includes(normalizeStatus(sourceGroup.submission_status, '')) && !hasRevision);
  const details = useQuery({
    queryKey: ['student-dashboard-group-detail', userId, id],
    queryFn: async () => {
      const result = await api.getGroup(id);
      const submission = (result?.data ?? result)?.submission;
      const decision = submission?.faculty_review?.decision || submission?.review_status;
      const nextStatus = decision || (submission?.approval_requested_at ? 'approval_requested' : submission?.status);
      return {
        submission_status: normalizeStatus(nextStatus, '') === 'draft' ? null : nextStatus || null,
        submission_project_title: nextStatus && normalizeStatus(nextStatus, '') !== 'draft' ? submission?.project_title : null,
        submission_resubmission_status: submission?.resubmission_status || null,
        submission_status_unavailable: false,
      };
    },
    enabled: Boolean(userId && path && needsDetail),
    staleTime: 120_000,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const group = needsDetail && details.data ? { ...sourceGroup, ...details.data } : sourceGroup;
  const checking = needsDetail && details.isFetching && !details.data;
  const statusUnknown = !hasStatus && !details.data;
  const revisionUnknown = needsDetail && !hasRevision && !details.data;
  const rawSubmission = normalizeStatus(group.submission_status, '');
  const submissionAliases = { 'in review': 'under_review', 'awaiting approval': 'approval_requested', declined: 'rejected', denied: 'rejected' };
  const submission = submissionAliases[rawSubmission] || rawSubmission.replace(/\s+/g, '_') || null;
  const adaptedGroup = {
    ...group,
    submission_status: statusUnknown ? null : submission,
    submission_resubmission_status: normalizeStatus(group.submission_resubmission_status, '').replace(/\s+/g, '_') || null,
    submission_status_unavailable: statusUnknown,
  };
  const retryStatus = async () => {
    if (!userId || !path) return;
    const result = await details.refetch({ cancelRefetch: false });
    if (result.isError) toast.error('Could not refresh group status');
    else toast.success('Group status refreshed');
  };
  return <GroupReferenceCard group={adaptedGroup} view={view} retrying={checking || details.isFetching || !userId || !path} onRetry={retryStatus} revisionUnknown={revisionUnknown}/>;
}

function DashboardGroups({ groups, query, userId }) {
  const [limit, setLimit] = useState(3);
  const [view, setView] = useState('list');
  return (
    <SectionCard className="dash-group-preview" title="Submission groups" description={`${groups.length} available groups`} icon={Users} action={<div className="dash-view-tools"><DashboardViewToggle view={view} onChange={setView} name="Groups"/><Link to="/app/groups" className="dash-section-link inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300"><span>View all</span><ArrowRight size={13}/></Link></div>}>
      {query.data === undefined || !groups.length ? <ModuleMessage query={query} empty="No submission groups available."/> : (
        <div className="space-y-3">
          <SmoothList className={view === 'list' ? 'groups-list' : 'groups-grid'}>
            {sortByRecent(groups).slice(0, limit).map((group, index) => <DashboardGroupCard key={group.id ?? group.group_id ?? group._id ?? index} group={group} view={view} userId={userId}/>)}
          </SmoothList>
          <SeeMore total={groups.length} limit={limit} setLimit={setLimit} initial={3}/>
        </div>
      )}
    </SectionCard>
  );
}

function ModulePreview({ title, description, icon, to, query, items, getTitle, getDetail, getDescription, getStatus, empty, onOpenItem }) {
  const [limit, setLimit] = useState(3);
  const [view, setView] = useState('list');
  const difficultyCounts = useMemo(() => {
    const counts = { easy:0, medium:0, advanced:0 };
    for (const item of items || []) {
      const lvl = normalizeStatus(item?.difficulty || item?.level || item?.difficulty_level, '');
      if (['easy','beginner'].includes(lvl)) counts.easy++;
      else if (['advanced','hard','expert'].includes(lvl)) counts.advanced++;
      else if (lvl) counts.medium++;
    }
    return counts;
  }, [items]);
  const IdeaIcon = icon || Lightbulb;
  return (
    <SectionCard className="dash-ideas-panel dash-flat-module" title={title} description={description} icon={icon} action={<div className="dash-module-actions"><DashboardViewToggle view={view} onChange={setView} name="Ideas"/><ViewModule to={to}/></div>}>
      {query.data === undefined || !items.length ? <ModuleMessage query={query} empty={empty}/> : (
        <div className="space-y-3">
          <div className={cn(moduleCardSurface,'dash-idea-total px-4 py-3')}>
            <span className={cn('text-sm font-medium',muted)}>Total available</span>
            <div className="dash-idea-counts">
              {difficultyCounts.easy > 0 && <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold',iconSurfaces.emerald)}>{difficultyCounts.easy} easy</span>}
              {difficultyCounts.medium > 0 && <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold',iconSurfaces.amber)}>{difficultyCounts.medium} medium</span>}
              {difficultyCounts.advanced > 0 && <span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold',iconSurfaces.rose)}>{difficultyCounts.advanced} advanced</span>}
            </div>
            <span className={cn('dash-idea-number text-xl font-bold tabular-nums',heading)}>{items.length}</span>
          </div>
          <SmoothList as="ul" className={view === 'list' ? 'dash-module-list' : 'dash-module-cards'}>
            {items.slice(0,limit).map((item,index) => {
              const id = item?.id || item?.idea_id || item?.slug;
              const href = id ? `${to}/${encodeURIComponent(id)}` : to;
              const category = typeof item?.category === 'object' ? item?.category?.name : item?.category || item?.category_name;
              const level = item?.difficulty || item?.level || item?.difficulty_level;
              const difficulty = normalizeStatus(level,'');
              const tone = ['easy','beginner'].includes(difficulty) ? 'emerald' : ['advanced','hard','expert'].includes(difficulty) ? 'rose' : 'amber';
              const summary = getDescription?.(item) || item?.short_description || item?.summary || item?.description;
              const detailText = getDetail?.(item) || [category,level].filter(Boolean).join(' · ');
              const glyph = <span className={cn(iconBox,'h-11 w-11',iconSurfaces[tone])}><IdeaIcon size={20}/></span>;
              const badges = <div className="flex flex-wrap items-center gap-1.5"><DifficultyPill level={level}/>
                {category && <span className={referenceProjectChip}>{category}</span>}
                {!level && detailText && <span className={cn('text-xs',muted)}>{detailText}</span>}
                {getStatus?.(item) && <StatusPill status={getStatus(item)}/>}
              </div>;
              return <li key={id || index} className={cn(moduleCardSurface,'overflow-hidden')}>
                <Link to={href} state={onOpenItem ? {idea:item} : undefined} onClick={e=>{if(onOpenItem){e.preventDefault();onOpenItem(item);}}} className="flex h-full min-w-0 flex-col">
                  {view === 'list' ? <div className="flex min-w-0 items-start gap-3 p-4">{glyph}<div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="min-w-0 break-words text-sm font-bold text-zinc-950 dark:text-white">{getTitle(item)}</h3><ProjectRefArrowUpRight size={16} className="shrink-0 text-zinc-400"/></div><div className="mt-1.5">{badges}</div>{summary && <p className={cn('mt-2 line-clamp-2 break-words text-xs leading-5',muted)}>{summary}</p>}</div></div> :
                    <><header className="flex min-w-0 items-start gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60">{glyph}<h3 className="min-w-0 flex-1 break-words text-base font-bold text-zinc-950 dark:text-white">{getTitle(item)}</h3><ProjectRefArrowUpRight size={16} className="shrink-0 text-zinc-400"/></header>
                    <div className="flex flex-1 flex-col gap-3 p-4">{badges}{summary && <p className={cn('line-clamp-3 break-words text-sm leading-6',muted)}>{summary}</p>}</div>
                    <footer className="mt-auto flex justify-end border-t border-zinc-100 px-4 py-3 dark:border-zinc-700/60"><span className={cn(openAction,'min-h-10')}>Open idea<ProjectRefArrowUpRight size={14}/></span></footer></>}
                </Link>
              </li>;
            })}
          </SmoothList>
          <SeeMore total={items.length} limit={limit} setLimit={setLimit} initial={3}/>
        </div>
      )}
    </SectionCard>
  );
}

function InboxSummary({ invitations, notifications, invitationsQuery, notificationsQuery, pendingInvitations, unreadNotifications, joinRequests }) {
  return (
    <SectionCard className="dash-flat-module dash-inbox-module" title="Inbox & notifications" description="Project invitations and workspace updates" icon={Bell}>
      <div className="space-y-3">
        <div className={cn(moduleCardSurface,"dash-inbox-card")}>
          <div className="dash-inbox-head flex min-w-0 flex-wrap items-center justify-between gap-2">
            <h3 className={cn('flex items-center gap-2 text-sm',heading)}><span className={cn(iconBox,"h-9 w-9",iconSurfaces.sky)}><Mail size={17}/></span> Invitations</h3><ViewModule to="/app/invitations"/>
          </div>
          <InfoRow icon={Clock} label="Awaiting response" filled={pendingInvitations.length > 0}>{invitationsQuery.isSuccess ? pendingInvitations.length : '—'}</InfoRow>
          <InfoRow icon={Users} label="Incoming join requests" filled={joinRequests.received.some(r => r.status === 'pending')}>{joinRequests.query.isSuccess ? joinRequests.received.filter(r => r.status === 'pending').length : '—'}</InfoRow>
          <InfoRow icon={Clock} label="My pending requests" filled={joinRequests.sent.some(r => r.status === 'pending')}>{joinRequests.query.isSuccess ? joinRequests.sent.filter(r => r.status === 'pending').length : '—'}</InfoRow>
          <InfoRow icon={Users} label="Total invitations" filled={invitations.length > 0}>{invitationsQuery.isSuccess ? invitations.length : '—'}</InfoRow>
        </div>
        <div className={cn(moduleCardSurface,"dash-inbox-card")}>
          <div className="dash-inbox-head flex min-w-0 flex-wrap items-center justify-between gap-2">
            <h3 className={cn('flex items-center gap-2 text-sm',heading)}><span className={cn(iconBox,"h-9 w-9",iconSurfaces.amber)}><Bell size={17}/></span> Notifications</h3><ViewModule to="/app/notifications"/>
          </div>
          <InfoRow icon={Bell} label="Unread" filled={unreadNotifications.length > 0}>{notificationsQuery.isSuccess ? unreadNotifications.length : '—'}</InfoRow>
          <InfoRow icon={CheckCircle2} label="Read" filled={notifications.length > unreadNotifications.length}>{notificationsQuery.isSuccess ? notifications.length-unreadNotifications.length : '—'}</InfoRow>
        </div>
      </div>
    </SectionCard>
  );
}

/* -------------------------------------------------------
   Auto-refresh dropdown (Desktop)
------------------------------------------------------- */

const AUTO_REFRESH_OPTIONS = [
  { value: 0, label: 'Off' },
  { value: 60_000, label: '1 min' },
  { value: 5 * 60_000, label: '5 min' },
];

function AutoRefreshSelect({ value, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    function close(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const current = AUTO_REFRESH_OPTIONS.find((option) => option.value === value) || AUTO_REFRESH_OPTIONS[0];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={cn(
          secondaryButton,
          value > 0 && 'border-zinc-300 bg-zinc-100 text-zinc-950 dark:border-zinc-600 dark:bg-zinc-700 dark:text-white',
        )}
        title="Auto-refresh interval"
      >
        <Clock size={15} />
        <span>Auto: {current.label}</span>
      </button>
        <ul
          role="listbox"
          data-open={open}
          aria-hidden={!open}
          ref={node => { if (node) node.inert = !open; }}
          className={cn(card, 'dash-menu-motion absolute right-0 top-full z-40 mt-2 w-40 overflow-hidden shadow-lg')}
        >
          {AUTO_REFRESH_OPTIONS.map((option) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                onClick={() => {
                  if (option.value !== value) {
                    onChange(option.value);
                    toast.success(option.value ? `Auto-refresh set to ${option.label}` : 'Auto-refresh turned off');
                  }
                  setOpen(false);
                }}
                className={cn(
                  'flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition-colors',
                  option.value === value
                    ? 'bg-zinc-100 font-semibold text-zinc-900 dark:bg-zinc-800 dark:text-white'
                    : '',
                )}
              >
                {option.label}
                {option.value === value && <CheckCircle2 size={14} />}
              </button>
            </li>
          ))}
        </ul>
    </div>
  );
}

/* -------------------------------------------------------
   Main Dashboard Component
------------------------------------------------------- */

async function loadActiveDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');
  if (error) throw error;
  return data || [];
}

export default function Dashboard() {
  const pageRef = useRef(null);
  const navigate = useNavigate();
  const { user, profile: authProfile } = useAuth();
  const queryClient = useQueryClient();
  const groupDetailsFetching = useIsFetching({ queryKey: ['student-dashboard-group-detail', user?.id] });
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [manualRefreshing, setManualRefreshing] = useState(false);
  const refreshLock = useRef(false);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useLayoutEffect(() => {
    function resetScroll() {
      window.scrollTo({ top: 0, behavior: 'instant' });
      for (let parent = pageRef.current?.parentElement; parent; parent = parent.parentElement) {
        if (parent.scrollTop !== 0) parent.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    resetScroll();
    const frame = window.requestAnimationFrame(resetScroll);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const [autoRefreshMs, setAutoRefreshMs] = useState(0);
  const [projectFilter, setProjectFilter] = useState('all');
  const [projectSearch, setProjectSearch] = useState('');
  const [taskTab, setTaskTab] = useState('open');
  const [taskView, setTaskView] = useState('list');
  const [projectLimit, setProjectLimit] = useState(3);
  const [projectView, setProjectView] = useState('list');
  const [taskLimit, setTaskLimit] = useState(3);
  useEffect(() => setProjectLimit(3), [projectFilter, projectSearch]);
  useEffect(() => setTaskLimit(3), [taskTab]);

  const { data: departments = [] } = useQuery({
    queryKey: ['researchflow-academic-departments'],
    queryFn: loadActiveDepartments,
    staleTime: 120_000,
    refetchOnWindowFocus: false,
  });

  const queryOptions = {
    enabled: Boolean(user?.id),
    staleTime: 120_000,
    retry: (count, error) => count < 1 && ![400, 401, 403, 404, 429].includes(error?.status),
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    refetchInterval: autoRefreshMs > 0 ? Math.max(autoRefreshMs, 60_000) : false,
  };

  const projectsQuery = useQuery({ queryKey: ['student-dashboard-projects'], queryFn: () => api.listProjects(), ...queryOptions });
  const tasksQuery = useQuery({ queryKey: ['student-dashboard-tasks'], queryFn: () => api.listMyTasks(), ...queryOptions });
  const notificationsQuery = useQuery({ queryKey: ['notifications'], queryFn: () => api.listNotifications(), ...queryOptions });
  const invitationsQuery = useQuery({ queryKey: ['student-dashboard-invitations'], queryFn: () => api.listMyInvitations(), ...queryOptions });

  const summaryOptions = { ...queryOptions, refetchInterval: false, enabled: Boolean(user?.id) };
  const meetingsQuery = useQuery({ queryKey: ['student-supervision-meetings', user?.id], queryFn: () => api.listSupervisionMeetings(), ...summaryOptions });
  const groupsQuery = useQuery({ queryKey: ['student-dashboard-group-summary', user?.id], queryFn: () => api.listGroups(), ...summaryOptions });
  const ideasQuery = useQuery({ queryKey: ['ideas'], queryFn: () => api.listIdeas(), ...summaryOptions });

  const meetings = useMemo(() => getArray(meetingsQuery.data, ['meetings']), [meetingsQuery.data]);
  const groups = useMemo(() => getArray(groupsQuery.data, ['groups','items']), [groupsQuery.data]);
  const ideas = useMemo(() => getArray(ideasQuery.data, ['ideas']), [ideasQuery.data]);

  const profile = authProfile || {};

  const projects = useMemo(() => getArray(projectsQuery.data, ['projects']), [projectsQuery.data]);
  const tasks = useMemo(() => getArray(tasksQuery.data, ['tasks', 'myTasks', 'submissions']), [tasksQuery.data]);
  const notifications = useMemo(() => getArray(notificationsQuery.data, ['notifications']), [notificationsQuery.data]);
  const joinRequests = useProjectJoinRequests(user?.id, notifications, Boolean(user?.id));
  const invitations = useMemo(() => getArray(invitationsQuery.data, ['invitations']), [invitationsQuery.data]);

  const activeProjects = useMemo(() => projects.filter((p) => !isInactiveProject(getProjectStatus(p))), [projects]);
  const completedProjects = useMemo(() => projects.filter((p) => isCompletedStatus(getProjectStatus(p))), [projects]);
  const teamProjectsCount = useMemo(() => projects.filter(isTeamProject).length, [projects]);
  const personalProjectsCount = useMemo(() => projects.filter(isPersonalProject).length, [projects]);
  const pendingTasks = useMemo(() => tasks.filter((t) => !isCompletedStatus(getTaskStatus(t))), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((t) => isCompletedStatus(getTaskStatus(t))), [tasks]);
  const unreadNotifications = useMemo(() => notifications.filter(isUnreadNotification), [notifications]);

  const pendingInvitations = useMemo(
    () => invitations.filter((inv) => {
      const status = normalizeStatus(inv?.status, 'pending');
      return !['accepted', 'rejected', 'declined', 'cancelled', 'expired'].includes(status);
    }),
    [invitations],
  );

  const overallProgress = useMemo(() => {
    if (!projects.length) return 0;
    return Math.round(projects.reduce((sum, p) => sum + getProgress(p), 0) / projects.length);
  }, [projects]);

  const taskCompletionRate = tasks.length ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  const allDeadlines = useMemo(() => {
    const fromTasks = tasks.map((t) => ({
      kind: 'task', title: getTaskTitle(t), deadline: getTaskDeadline(t), done: isCompletedStatus(getTaskStatus(t)),
    }));
    const fromProjects = projects.map((p) => ({
      kind: 'project', title: getProjectTitle(p), deadline: getProjectDeadline(p), done: isInactiveProject(getProjectStatus(p)),
    }));
    return [...fromTasks, ...fromProjects].filter((i) => toDate(i.deadline));
  }, [tasks, projects]);

  const openDeadlines = useMemo(() => allDeadlines.filter((i) => !i.done), [allDeadlines]);
  const overdueCount = useMemo(() => openDeadlines.filter((i) => isOverdueDeadline(i.deadline)).length, [openDeadlines]);
  const dueThisWeek = useMemo(
    () => openDeadlines.filter((i) => { const d = daysFromToday(i.deadline); return d !== null && d >= 0 && d <= 6; }).length,
    [openDeadlines],
  );

  const sortedOpenDeadlines = useMemo(() => sortByDateAscending(openDeadlines, (i) => i.deadline), [openDeadlines]);

  const nextDeadline = useMemo(
    () => sortByDateAscending(openDeadlines.filter((i) => { const d = daysFromToday(i.deadline); return d !== null && d >= 0; }), (i) => i.deadline)[0] || null,
    [openDeadlines],
  );

  const focusScore = useMemo(() => {
    if (!projects.length && !tasks.length) return 0;
    const parts = [overallProgress, taskCompletionRate];
    if (overdueCount === 0) parts.push(100);
    else parts.push(Math.max(0, 100 - overdueCount * 15));
    return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
  }, [overallProgress, taskCompletionRate, overdueCount, projects.length, tasks.length]);

  const weekStrip = useMemo(() => {
    const today = startOfDay(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const key = dayKey(d);
      const count = openDeadlines.filter((ev) => {
        const ed = toDate(ev.deadline);
        return ed && dayKey(startOfDay(ed)) === key;
      }).length;
      const label = new Intl.DateTimeFormat('en-IN', { weekday: 'narrow' }).format(d);
      return { key, label, dayNum: d.getDate(), count, isToday: i === 0 };
    });
  }, [openDeadlines]);

  const projectBreakdown = useMemo(() => {
    const count = (list) => projects.filter((p) => list.includes(getProjectStatus(p))).length;
    const inProgress = count(['in progress', 'active', 'ongoing', 'draft']);
    const review = count(['pending', 'under review', 'in review', 'submitted', 'awaiting approval']);
    const done = completedProjects.length;
    return [
      { label: 'In progress', count: inProgress, shade: 'bg-sky-500 dark:bg-sky-400', dot: 'bg-sky-500' },
      { label: 'Under review', count: review, shade: 'bg-amber-500 dark:bg-amber-400', dot: 'bg-amber-500' },
      { label: 'Completed', count: done, shade: 'bg-emerald-500 dark:bg-emerald-400', dot: 'bg-emerald-500' },
      { label: 'Other', count: Math.max(0, projects.length - inProgress - review - done), shade: 'bg-zinc-300 dark:bg-zinc-600', dot: 'bg-zinc-400' },
    ];
  }, [projects, completedProjects]);

  const taskBreakdown = useMemo(() => {
    const overdue = pendingTasks.filter((t) => isOverdueDeadline(getTaskDeadline(t))).length;
    const review = pendingTasks.filter((t) => {
      const d = daysFromToday(getTaskDeadline(t));
      return (d === null || d >= 0) && ['under review', 'in review', 'submitted', 'awaiting approval'].includes(getTaskStatus(t));
    }).length;
    return [
      { label: 'Completed', count: completedTasks.length, shade: 'bg-emerald-500 dark:bg-emerald-400', dot: 'bg-emerald-500' },
      { label: 'Under review', count: review, shade: 'bg-amber-500 dark:bg-amber-400', dot: 'bg-amber-500' },
      { label: 'Overdue', count: overdue, shade: 'bg-rose-500 dark:bg-rose-400', dot: 'bg-rose-500' },
      { label: 'Open', count: Math.max(0, pendingTasks.length - overdue - review), shade: 'bg-amber-400 dark:bg-amber-300', dot: 'bg-amber-400' },
    ];
  }, [pendingTasks, completedTasks]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    return sortByRecent(projects)
      .filter((project) => {
        const status = getProjectStatus(project);
        if (projectFilter === 'active' && isInactiveProject(status)) return false;
        if (projectFilter === 'team' && !isTeamProject(project)) return false;
        if (projectFilter === 'personal' && !isPersonalProject(project)) return false;
        if (projectFilter === 'review' && !['pending', 'under review', 'in review', 'submitted', 'awaiting approval'].includes(status)) return false;
        if (projectFilter === 'completed' && !isCompletedStatus(status)) return false;
        if (!q) return true;
        return [getProjectTitle(project), getProjectCode(project), project?.branch, project?.description]
          .filter(Boolean)
          .some((val) => String(val).toLowerCase().includes(q));
      })
      ;
  }, [projects, projectFilter, projectSearch]);

  const displayedTasks = useMemo(() => {
    if (taskTab === 'completed') return sortByRecent(completedTasks);
    if (taskTab === 'overdue') {
      return sortByDateAscending(
        pendingTasks.filter((t) => isOverdueDeadline(getTaskDeadline(t))),
        getTaskDeadline,
      );
    }
    return sortByDateAscending(pendingTasks, getTaskDeadline);
  }, [pendingTasks, completedTasks, taskTab]);

  const isLoading = projectsQuery.isLoading || tasksQuery.isLoading;
  const dashboardError = projectsQuery.error || tasksQuery.error;
  const isRefreshing = manualRefreshing ||
    projectsQuery.isFetching || tasksQuery.isFetching ||
    notificationsQuery.isFetching || invitationsQuery.isFetching || meetingsQuery.isFetching ||
    groupsQuery.isFetching || ideasQuery.isFetching || joinRequests.query.isFetching || groupDetailsFetching > 0;

  const refetchAll = useCallback(async () => {
    if (refreshLock.current) return;
    refreshLock.current = true;
    setManualRefreshing(true);
    const startedAt = Date.now();
    try {
      const requests = [
        projectsQuery.refetch({ cancelRefetch: false }), tasksQuery.refetch({ cancelRefetch: false }),
        notificationsQuery.refetch({ cancelRefetch: false }), invitationsQuery.refetch({ cancelRefetch: false }),
      ];
      if (user?.id) {
        requests.push(meetingsQuery.refetch({ cancelRefetch: false }), groupsQuery.refetch({ cancelRefetch: false }), ideasQuery.refetch({ cancelRefetch: false }));
        requests.push(queryClient.refetchQueries({ queryKey: ['student-dashboard-group-detail', user.id], type: 'active' }, { throwOnError: true, cancelRefetch: false }));
        if (typeof joinRequests.query.refetch === 'function') requests.push(joinRequests.query.refetch({ cancelRefetch: false }));
      }
      const results = await Promise.allSettled(requests);
      const failed = results.filter(result => result.status === 'rejected' ||
        result.value?.isError || result.value?.status === 'error').length;
      if (mountedRef.current) {
        if (failed === results.length) {
          toast.error('Could not refresh workspace. Please try again.');
        } else if (failed > 0) {
          toast.error('Some workspace sections could not be refreshed.');
        } else {
          toast.success('Workspace refreshed');
        }
      }
    } catch {
      if (mountedRef.current) toast.error('Could not refresh workspace. Please try again.');
    } finally {
      // Make quick/cached refreshes perceptible without delaying any API call.
      const remaining = Math.max(0, 450 - (Date.now() - startedAt));
      if (remaining) await new Promise(resolve => setTimeout(resolve, remaining));
      refreshLock.current = false;
      if (mountedRef.current) setManualRefreshing(false);
    }
  }, [projectsQuery, tasksQuery, notificationsQuery, invitationsQuery, meetingsQuery, groupsQuery, ideasQuery, joinRequests.query, user?.id, queryClient]);

  const openIdea = useCallback((idea) => {
    const id = idea?.id || idea?.idea_id || idea?.slug;
    if (id) {
      navigate(`/app/ideas/${encodeURIComponent(id)}`, { state: { idea } });
    } else {
      navigate('/app/ideas', { state: { selectedIdea: idea } });
    }
  }, [navigate]);

  const displayName = String(profile?.full_name || profile?.name || profile?.username || 'Student');
  const firstName = displayName.trim().split(/\s+/)[0] || 'Student';
  const branchCode = String(profile?.branch || '');
  const department = (Array.isArray(departments) ? departments : []).find(({ code }) => String(code || '').trim().toUpperCase() === branchCode.trim().toUpperCase());
  const branch = department?.name ? `${department.name} (${department.code})` : branchCode || profile?.department || profile?.course || '';
  const academicYear = profile?.academic_year || '';
  const sessionYear = profile?.session_year || profile?.academic_session || '';

  if (isLoading) {
    return (
      <div
        ref={pageRef}
        className="student-dashboard w-full min-w-0 space-y-3 pb-6 sm:space-y-3.5 sm:pb-8"
        aria-busy="true"
        aria-label="Loading dashboard"
      >
        <style>{dashboardStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={dashboardBreadcrumb} />
        </div>
        <LoadingState />
      </div>
    );
  }

  if (dashboardError && projects.length === 0 && tasks.length === 0) {
    return (
      <div ref={pageRef} className="student-dashboard w-full min-w-0 space-y-3 pb-6 sm:space-y-3.5 sm:pb-8">
        <style>{dashboardStyles}</style>
        <div className="hidden lg:contents">
          <StudentGroupBreadcrumb items={dashboardBreadcrumb} />
        </div>
        <ErrorState error={dashboardError} onRetry={refetchAll} refreshing={isRefreshing} />
      </div>
    );
  }

  const projectDataReady = projectsQuery.isSuccess || projectsQuery.data !== undefined;
  const taskDataReady = tasksQuery.isSuccess || tasksQuery.data !== undefined;
  const deadlineDataReady = projectDataReady && taskDataReady;
  const busiestDay = weekStrip.reduce((busiest, day) => (day.count > busiest.count ? day : busiest), weekStrip[0]);
  const oldestOverdue = sortByDateAscending(
    openDeadlines.filter((item) => isOverdueDeadline(item.deadline)),
    (item) => item.deadline,
  )[0];
  const leadProject = activeProjects.reduce(
    (best, project) => (!best || getProgress(project) > getProgress(best) ? project : best),
    null,
  );
  const leadId = leadProject?.id || leadProject?.project_id;
  const readRate = notifications.length
    ? Math.round(((notifications.length - unreadNotifications.length) / notifications.length) * 100)
    : null;

  const insightItems = [
    { label: 'Team projects', value: projectDataReady ? teamProjectsCount : '—', icon: Users, to: '/app/projects' },
    { label: 'No project deadline', value: projectDataReady ? activeProjects.filter((project) => !toDate(getProjectDeadline(project))).length : '—', icon: Flag, to: '/app/projects' },
    { label: 'Due tomorrow', value: deadlineDataReady ? openDeadlines.filter((item) => daysFromToday(item.deadline) === 1).length : '—', icon: CalendarDays },
    { label: 'Tasks completed', value: taskDataReady ? `${completedTasks.length} / ${tasks.length}` : '—', progress: taskDataReady && tasks.length ? taskCompletionRate : undefined, icon: CheckCircle2, to: '/app/tasks' },
    { label: 'Pending invites', value: invitationsQuery.isSuccess ? pendingInvitations.length : '—', icon: Users, to: '/app/invitations' },
    { label: 'Due today', value: deadlineDataReady ? weekStrip[0].count : '—', icon: CalendarDays },
    { label: 'Overdue tasks', value: taskDataReady ? openDeadlines.filter((item) => item.kind === 'task' && isOverdueDeadline(item.deadline)).length : '—', icon: AlertCircle, to: '/app/tasks' },
    { label: 'Tasks without dates', value: taskDataReady ? pendingTasks.filter((task) => !toDate(getTaskDeadline(task))).length : '—', icon: ClipboardList, to: '/app/tasks' },
    { label: 'Project drafts', value: projectDataReady ? projects.filter((project) => getProjectStatus(project) === 'draft').length : '—', icon: FileText, to: '/app/projects' },
    { label: 'Under review', value: projectDataReady ? projects.filter((project) => ['under review', 'in review'].includes(getProjectStatus(project))).length : '—', icon: Clock, to: '/app/projects' },
    { label: 'Awaiting members', value: projectDataReady ? projects.filter((project) => getProjectStatus(project) === 'awaiting members').length : '—', icon: Layers, to: '/app/projects' },
    { label: 'Notifications read', value: !notificationsQuery.isSuccess ? '—' : readRate === null ? '0%' : `${readRate}%`, progress: notificationsQuery.isSuccess ? (readRate ?? undefined) : undefined, icon: Bell, to: '/app/notifications' },
    { label: 'Busiest day', value: !deadlineDataReady ? '—' : busiestDay.count ? `${busiestDay.label} ${busiestDay.dayNum}` : 'Clear', detail: deadlineDataReady && busiestDay.count ? `${busiestDay.count} due` : null, icon: Activity },
    { label: 'Oldest overdue', value: !deadlineDataReady ? '—' : oldestOverdue?.title || 'None', detail: deadlineDataReady && oldestOverdue ? formatDate(oldestOverdue.deadline) : null, icon: Flag },
    { label: 'Furthest along', value: !projectDataReady ? '—' : leadProject ? getProjectTitle(leadProject) : 'None', progress: projectDataReady && leadProject ? getProgress(leadProject) : undefined, detail: projectDataReady && leadProject ? `${getProgress(leadProject)}% complete` : null, icon: TrendingUp, to: leadId ? `/app/projects/${encodeURIComponent(leadId)}` : undefined },
  ];

  const chip =
    'inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200';

  return (
    <div ref={pageRef} className="student-dashboard w-full min-w-0 space-y-3 pb-8 sm:space-y-4 sm:pb-10">
      <style>{dashboardStyles}</style>

      <div className="hidden lg:contents">
        <StudentGroupBreadcrumb items={dashboardBreadcrumb} />
      </div>

      {/* Header Card */}
      <section className={cn(card, 'min-h-[80px] px-4 py-3.5 sm:px-5')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="dash-header-main flex min-w-0 items-center gap-3.5 sm:gap-4">
            <span className={cn(iconBox, 'h-11 w-11 sm:h-12 sm:w-12', iconSurfaces.neutral)}>
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={displayName} decoding="async" className="h-full w-full rounded-full object-cover" />
              ) : (
                <span className="text-sm font-bold sm:text-base">{getInitials(displayName)}</span>
              )}
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-2xl">
                {getGreeting()}, {firstName}
              </h1>
              <p className={cn('mt-0.5 max-w-2xl text-xs leading-5 sm:mt-1 sm:text-sm sm:leading-6', muted)}>
                {overdueCount
                  ? `${overdueCount} item${overdueCount === 1 ? ' is' : 's are'} overdue.`
                  : dueThisWeek
                    ? `${dueThisWeek} deadline${dueThisWeek === 1 ? '' : 's'} due this week.`
                    : 'Everything is on track.'}
              </p>
            </div>
          </div>

          <div className="dash-header-actions">
            <div className="dash-auto-refresh">
              <AutoRefreshSelect value={autoRefreshMs} onChange={setAutoRefreshMs} disabled={isRefreshing && autoRefreshMs === 0} />
            </div>
            <Link to="/app/projects/join" className={cn(secondaryButton, 'gap-1.5 px-2.5 text-xs sm:px-4 sm:text-sm')}>
              <Hash size={15} className={dashTones.violet} />
              <span>Join by ID</span>
            </Link>
            <DashboardRefreshButton busy={isRefreshing} onClick={refetchAll} />
            <Link to="/app/projects/new" className={cn(primaryButton, 'dash-new-project px-3')}>
              <Plus size={15} />
              <span>New project</span>
            </Link>
          </div>
        </div>

        {(branch || academicYear || sessionYear) && (
          <div className="mt-3 hidden flex-wrap items-center gap-2 lg:flex">
            {branch && (
              <span className={chip}>
                <GraduationCap size={14} className={dashTones.emerald} />
                <span>{branch}</span>
              </span>
            )}
            {academicYear && (
              <span className={chip}>
                <CalendarDays size={14} className={dashTones.violet} />
                <span>{academicYear}</span>
              </span>
            )}
            {sessionYear && (
              <span className={chip}>
                <CalendarDays size={14} className={dashTones.sky} />
                <span>Session {sessionYear}</span>
              </span>
            )}
          </div>
        )}
      </section>

      {/* Clock & Quick Navigation Bar */}
      <section className={cn(card, 'flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5')}>
        <LiveClock />
        <div className="hidden flex-wrap items-center gap-2 lg:flex">
          <Link to="/app/meetings" className={secondaryButton}><CalendarDays size={15} className={dashTones.neutral}/>Meetings</Link>
          <Link to="/app/ideas" className={secondaryButton}><Lightbulb size={15} className={dashTones.amber}/>Ideas</Link>
          <Link to="/app/groups" className={secondaryButton}><Users size={15} className={dashTones.emerald} /><span>My Groups</span></Link>
          <Link to="/app/profile" className={secondaryButton}><UserRound size={15} className={dashTones.violet} /><span>Profile</span></Link>
          <Link to="/app/settings" className={secondaryButton}><Settings size={15} className={dashTones.neutral} /><span>Settings</span></Link>
        </div>
      </section>

      {dashboardError && (
        <p role="status" className={cn(card, 'px-4 py-3 text-xs text-amber-700 dark:text-amber-300')}>
          Some workspace data could not be refreshed. Use Refresh to try again.
        </p>
      )}

      <StatisticsStrip items={[
        { label: 'Total projects', value: projectDataReady ? projects.length : '—', icon: FolderKanban, to: '/app/projects', description: `${activeProjects.length} currently active` },
        { label: 'Team projects', value: projectDataReady ? teamProjectsCount : '—', icon: Users, to: '/app/projects', description: 'Collaborative team workspaces' },
        { label: 'Pending tasks', value: taskDataReady ? pendingTasks.length : '—', icon: ClipboardList, to: '/app/tasks', description: 'Open your tasks' },
        { label: 'Unread alerts', value: notificationsQuery.isSuccess ? unreadNotifications.length : '—', icon: Bell, to: '/app/notifications', description: 'Open notifications' },

          {label:'Pending invites', value: invitationsQuery.isSuccess ? pendingInvitations.length : '—', icon:Mail, to:'/app/invitations'},
          {label:'Join requests', value:joinRequests.query.isSuccess ? joinRequests.received.filter(r=>r.status==='pending').length : '—', icon:Users,to:'/app/invitations'},
          {label:'Groups', value:groupsQuery.isSuccess ? groups.length : '—', icon:Layers,to:'/app/groups'},
          {label:'Due today', value:deadlineDataReady ? weekStrip[0].count : '—', icon:CalendarDays,to:'/app/tasks'},
        ]} />
      {overdueCount > 0 && (
        <div className={cn(card, 'dash-overdue border-amber-200 bg-amber-50/70 px-3.5 py-3 dark:border-amber-500/30 dark:bg-amber-500/10')}>
          <div className="flex min-w-0 items-center gap-3">
            <div className={cn(iconBox, 'h-10 w-10 text-amber-600 dark:text-amber-400')}>
              <Flag size={18} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-zinc-950 dark:text-white">
                {overdueCount} overdue item{overdueCount === 1 ? ' needs' : 's need'} attention
              </p>
              <p className={cn('hidden text-xs sm:block', muted)}>
                Review overdue tasks and project deadlines to stay on schedule.
              </p>
            </div>
          </div>
          <Link to={openDeadlines.some(item => item.kind === 'task' && isOverdueDeadline(item.deadline)) ? '/app/tasks' : '/app/projects'} className={cn(secondaryButton, 'ml-auto min-h-9 px-3 text-xs sm:text-sm')}>
            <span>Review deadlines</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      )}

      {/* Primary Workspace: Your Workspaces / Recent Projects & Tasks */}
      <div className="dash-primary-grid">
        <SectionCard
          title="Your workspaces"
          icon={FolderOpen}
          className="dash-recent-projects"
          description={projectDataReady ? (filteredProjects.length === projects.length ? `${projects.length} projects` : `${filteredProjects.length} of ${projects.length} projects`) : 'Projects and submissions'}
          action={<Link to="/app/projects" className="dash-section-link inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300"><span>View all</span><ArrowRight size={13}/></Link>}
        >
          {projects.length > 0 && (
            <div className="dash-workspace-controls mb-3 grid min-w-0 rounded-[22px] border border-zinc-200 bg-white p-2 dark:border-zinc-700/60 dark:bg-zinc-900 sm:p-3">
              <div className="dash-workspace-search flex min-w-0 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 text-zinc-900 focus-within:border-zinc-400 focus-within:ring-2 focus-within:ring-zinc-500/10 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white">
                <Search size={15} className="shrink-0 text-zinc-500 dark:text-zinc-400" />
                <input
                  type="search"
                  value={projectSearch}
                  onChange={(event) => setProjectSearch(event.target.value)}
                  placeholder="Search projects"
                  aria-label="Search workspaces"
                  className="dashboard-search-input w-full min-w-0 flex-1 appearance-none p-0 text-base placeholder:text-zinc-500 dark:placeholder:text-zinc-400 sm:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                {projectSearch && <button type="button" onClick={() => setProjectSearch('')} aria-label="Clear search" className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-zinc-500 dark:text-zinc-400"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>}
              </div>
              <WorkspaceFilter value={projectFilter} onChange={setProjectFilter} teamCount={teamProjectsCount} personalCount={personalProjectsCount}/>
              <DashboardViewToggle view={projectView} onChange={setProjectView} name="Projects"/>
            </div>
          )}

          {!projectDataReady ? (
            <ModuleMessage query={projectsQuery} empty="No projects yet." />
          ) : filteredProjects.length > 0 ? (
            <SmoothList className={projectView === 'list' ? 'dash-reference-project-list' : 'dash-reference-project-grid'}>
              {filteredProjects.slice(0, projectLimit).map((project, idx) => (
                <ProjectCard key={project.id || project.project_id || idx} project={project} view={projectView} />
              ))}
            </SmoothList>
          ) : (
            <EmptyState
              icon={FolderOpen}
              title={projects.length ? 'No matching projects' : 'No projects yet'}
              description={projects.length ? 'Try another filter tab or search query.' : 'Create your first project to get started.'}
            />
          )}
          <SeeMore total={filteredProjects.length} limit={projectLimit} setLimit={setProjectLimit}/>
        </SectionCard>

        <SectionCard
          className="dash-flat-module"
          title="Your tasks"
          icon={ClipboardList}
          description="Recent work and upcoming due dates."
          action={<div className="dash-module-actions"><DashboardViewToggle view={taskView} onChange={setTaskView} name="Tasks"/><ViewModule to="/app/tasks"/></div>}
        >
          <div className="dash-task-filters mb-3 grid grid-cols-3 gap-1.5 rounded-[22px] bg-white p-2 dark:bg-zinc-900">
            {[
              { id: 'open', label: `Open (${pendingTasks.length})` },
              { id: 'overdue', label: `Overdue (${pendingTasks.filter(t => isOverdueDeadline(getTaskDeadline(t))).length})` },
              { id: 'completed', label: `Done (${completedTasks.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTaskTab(tab.id)}
                aria-pressed={taskTab === tab.id}
                className={pillButton(taskTab === tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {!taskDataReady ? (
            <ModuleMessage query={tasksQuery} empty="No tasks here." />
          ) : displayedTasks.length > 0 ? (
            <SmoothList className={taskView === 'list' ? 'dash-module-list' : 'dash-module-cards'}>
              {displayedTasks.slice(0, taskLimit).map((task, i) => (
                <TaskRow key={task.id || i} task={task} view={taskView}/>
              ))}
            </SmoothList>
          ) : (
            <EmptyState
              icon={ClipboardList}
              title="No tasks here"
              description="Tasks assigned to you will show up in this list."
            />
          )}
          <SeeMore total={displayedTasks.length} limit={taskLimit} setLimit={setTaskLimit}/>
        </SectionCard>
        <MeetingSummary meetings={meetings} query={meetingsQuery} studentId={user?.id}/>
      </div>

      {/* Workspace Modules Overview */}
      <div className="dash-module-grid" aria-label="Workspace pages overview">
        <DashboardGroups groups={groups} query={groupsQuery} userId={user?.id}/>
        <ModulePreview
          title="Ideas library"
          description="Explore your next project"
          icon={Lightbulb}
          to="/app/ideas"
          query={ideasQuery}
          items={ideas}
          onOpenItem={openIdea}
          getTitle={(idea) => idea.title || idea.name || 'Untitled idea'}
          getDescription={(idea) => idea.short_description || idea.summary || idea.description}
          empty="No project ideas available."
        />
        <InboxSummary
          invitations={invitations}
          notifications={notifications}
          invitationsQuery={invitationsQuery}
          notificationsQuery={notificationsQuery}
          joinRequests={joinRequests}
          pendingInvitations={pendingInvitations}
          unreadNotifications={unreadNotifications}
        />
      </div>

      <button type="button" aria-expanded={showAnalytics} aria-controls="dashboard-analytics" onClick={()=>setShowAnalytics(v=>!v)} className={cn(card,'flex w-full items-center justify-between gap-3 px-4 py-3 text-sm font-semibold')}><span className="flex min-w-0 items-center gap-2"><TrendingUp size={18}/> Workspace analytics & tools</span><span className="flex shrink-0 items-center gap-2">{showAnalytics?'Show less':'Show more'}<ChevronRight size={15} className={cn('dash-chevron',showAnalytics?'rotate-90':'')}/></span></button>
      <div id="dashboard-analytics" data-open={showAnalytics} aria-hidden={!showAnalytics} ref={node => { if (node) node.inert = !showAnalytics; }} className="dash-disclosure">
      <div className="dash-disclosure-inner">
      <div className="space-y-3 dash-analytics">
      {/* Status Breakdowns */}
      <section className="dash-status-grid min-w-0">
        <SectionCard title="Project status" icon={FolderKanban} description="Where your projects stand.">
          <Breakdown items={projectBreakdown} total={projects.length} ready={projectDataReady} emptyLabel="Create a project to see its status here." />
        </SectionCard>
        <SectionCard title="Task status" icon={ClipboardList} description="How your tasks are distributed.">
          <Breakdown items={taskBreakdown} total={tasks.length} ready={taskDataReady} emptyLabel="Tasks assigned to you will show up here." />
        </SectionCard>
        <SectionCard title="Completion snapshot" icon={CheckCircle2} description="Overall delivery health.">
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                <span className={muted}>Projects done</span>
                <span className={cn('font-bold tabular-nums', heading)}>{completedProjects.length}/{projects.length || 0}</span>
              </div>
              <ProgressBar value={projects.length ? Math.round((completedProjects.length / projects.length) * 100) : 0} label="Projects completed" />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between gap-2 text-sm">
                <span className={muted}>Tasks done</span>
                <span className={cn('font-bold tabular-nums', heading)}>{completedTasks.length}/{tasks.length || 0}</span>
              </div>
              <ProgressBar value={taskCompletionRate} label="Tasks completed" />
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="min-w-0 border-t border-zinc-100 py-3 dark:border-zinc-700/60">
                <p className={cn('text-xs', muted)}>Overdue</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-zinc-950 dark:text-white">{overdueCount}</p>
              </div>
              <div className="min-w-0 border-t border-zinc-100 py-3 dark:border-zinc-700/60">
                <p className={cn('text-xs', muted)}>Due in 7 days</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-zinc-950 dark:text-white">{dueThisWeek}</p>
              </div>
            </div>
          </div>
        </SectionCard>
      </section>

      {/* Focus Score + This Week */}
      <section className="dash-desktop-grid min-w-0">
        <article className={cn(card, 'flex min-w-0 flex-col justify-between p-5')}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={cn(iconBox, 'h-10 w-10', dashTones.emerald)}>
                <TrendingUp aria-hidden="true" size={20} />
              </span>
              <div>
                <h2 className={cn('text-base', heading)}>Focus score</h2>
                <p className={cn('mt-0.5 text-xs', muted)}>
                  Based on project progress, task completion, and overdue items.
                </p>
              </div>
            </div>
            <ProgressRing percent={focusScore} size={56} stroke={5} />
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="mb-1.5 flex justify-between gap-2 text-xs">
                <span className={muted}>Average project progress</span>
                <span className={cn('tabular-nums', heading)}>{overallProgress}%</span>
              </div>
              <ProgressBar value={overallProgress} label="Average project progress" />
            </div>
            <div>
              <div className="mb-1.5 flex justify-between gap-2 text-xs">
                <span className={muted}>Task completion</span>
                <span className={cn('tabular-nums', heading)}>{taskCompletionRate}%</span>
              </div>
              <ProgressBar value={taskCompletionRate} label="Task completion" />
            </div>
          </div>
        </article>

        <article className={cn(card, 'min-w-0 p-5')}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className={cn(iconBox, 'h-10 w-10', dashTones.sky)}>
                <CalendarDays aria-hidden="true" size={20} />
              </span>
              <div>
                <h2 className={cn('text-base', heading)}>This week</h2>
                <p className={cn('mt-0.5 text-xs', muted)}>Open deadlines by day</p>
              </div>
            </div>
            <Link to="/app/tasks" className={openAction}>
              <span>Open tasks</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-2">
            {weekStrip.map((day) => (
              <div
                key={day.key}
                className={cn(
                  'dash-week-day flex min-w-0 flex-col items-center border py-2.5 text-center',
                  day.isToday
                    ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-200 dark:bg-zinc-200 dark:text-zinc-950'
                    : 'border-zinc-200 dark:border-zinc-700/60',
                )}
              >
                <span className={cn('text-[10px] font-medium', day.isToday ? 'opacity-90' : muted)}>{day.label}</span>
                <span className="mt-1 text-sm font-bold tabular-nums">{day.dayNum}</span>
                <span
                  className={cn(
                    'mt-1.5 h-1.5 w-1.5 rounded-full',
                    day.count > 0
                      ? day.isToday ? 'bg-white' : 'bg-amber-500'
                      : day.isToday ? 'bg-white/30' : 'bg-zinc-200 dark:bg-zinc-700',
                  )}
                />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className={chip}>
              <CalendarDays aria-hidden="true" size={13} />
              <span>{dueThisWeek} due in 7 days</span>
            </span>
            {overdueCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                <AlertCircle aria-hidden="true" size={13} />
                <span>{overdueCount} overdue</span>
              </span>
            )}
          </div>
        </article>
      </section>

      {/* Calendar + Timer + Upcoming Deadlines */}
      <section className="dash-desktop-grid dash-tools-grid min-w-0 items-start">
        <CalendarCard events={openDeadlines} />
        <TimerCard />
        <div className="dash-tool-stack min-w-0 space-y-3.5">
          <NextDeadlineCard item={nextDeadline || sortedOpenDeadlines[0]} timeline={sortedOpenDeadlines.filter(item => item !== (nextDeadline || sortedOpenDeadlines[0]))} />
          <SectionCard title="Research overview" icon={BookOpen} description="Progress across your work.">
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className={muted}>Average project completion</span>
                  <span className={cn('font-bold', heading)}>{overallProgress}%</span>
                </div>
                <ProgressBar value={overallProgress} label="Average project completion" />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className={muted}>Tasks completed</span>
                  <span className={cn('font-bold', heading)}>{completedTasks.length}/{tasks.length}</span>
                </div>
                <ProgressBar value={taskCompletionRate} label="Task completion" />
              </div>
            </div>
          </SectionCard>
        </div>
      </section>

      <WorkspaceInsights items={insightItems} />
      </div>
      </div>
      </div>
    </div>
  );
}
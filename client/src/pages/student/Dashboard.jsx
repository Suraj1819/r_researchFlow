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
    padding-inline: clamp(0.5rem, 1.4%, 1.25rem);
    overflow-wrap: break-word;
    word-break: normal;
  }
  .student-dashboard { --dash-card-radius: 26px; --dash-inner-radius: 22px; }
  @media (min-width: 640px) {
    .student-dashboard { --dash-card-radius: 32px; --dash-inner-radius: 26px; }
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
  .dash-rabbit-button.dash-rabbit-retry { --dash-rabbit-eye: #3d5875; }
  .dark .dash-rabbit-button.dash-rabbit-retry { --dash-rabbit-eye: #4b6582; }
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
    .dash-workspace-toolbar > label { width:100%; min-width:0; }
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
    .dash-project-grid:has(> :nth-child(3)) > :last-child:nth-child(3n + 1) { grid-column:2; }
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
    .dash-group-preview-grid:has(> :nth-child(4)) > :last-child:nth-child(3n + 1) { grid-column:2; }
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
  @media (prefers-reduced-motion: reduce) {
    .student-dashboard * { animation-duration:0.01ms !important; transition-duration:0.01ms !important; transition-delay:0ms !important; }
  }
`;

/* -------------------------------------------------------
   Matte-Gray Surface Tokens (Workspace Consistent)
------------------------------------------------------- */

const card =
  'dash-card min-w-0 rounded-[28px] border border-zinc-200/90 bg-white shadow-[0_1px_2px_rgba(24,24,27,0.03)] dark:border-zinc-700/60 dark:bg-zinc-900 dark:shadow-none';

const muted = 'text-zinc-500 dark:text-zinc-400';
const heading = 'font-semibold tracking-tight text-zinc-950 dark:text-white';
const iconBox =
  'dash-icon inline-flex shrink-0 items-center justify-center rounded-full bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-200';

const buttonBase =
  'inline-flex min-h-11 max-w-full min-w-0 touch-manipulation items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-500 disabled:cursor-not-allowed disabled:opacity-50';

const primaryButton = cn(
  buttonBase,
  'border border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582] ',
);

const secondaryButton = cn(
  buttonBase,
  'border border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 ',
);

const pillButton = (selected) =>
  cn(
    buttonBase,
    'min-h-9 min-w-0 whitespace-nowrap border px-3 text-xs sm:min-h-10 sm:px-3.5 sm:text-sm',
    selected
      ? 'border-[#3D5875] bg-[#3D5875]/10 text-[#3D5875] dark:border-[#6885A5] dark:bg-[#4B6582]/20 dark:text-sky-200'
      : 'border-zinc-200 bg-white text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 ',
  );

const linkAction =
  'inline-flex min-h-9 items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-700 transition-colors dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 ';

const dashTones = {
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
      {limit < total && <button type="button" className={cn(linkAction,'min-h-10 whitespace-nowrap')} disabled={busy} aria-busy={busy} onClick={expand}>{busy ? <><RunningRabbit size={24} running eyeColor="currentColor"/> Loading…</> : <>View more <ChevronRight size={13} className="rotate-90"/></>}</button>}
    </div>
  </div>;
}

function DashboardViewToggle({ view, onChange, name }) {
  return (
    <div role="group" aria-label={`${name} layout`} className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-700 dark:bg-zinc-800">
      {[{ id:'list', label:'List', Icon:ClipboardList },{ id:'grid', label:'Cards', Icon:Layers }].map(({id,label,Icon}) => (
        <button key={id} type="button" aria-pressed={view === id} aria-label={`${name}: ${label} view`} onClick={() => onChange(id)}
          className={cn('inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3',
            view === id ? 'bg-[#DADBDD] text-zinc-900 dark:bg-[#505359] dark:text-white' : 'text-zinc-500 dark:text-zinc-400')}>
          <Icon size={14}/><span>{label}</span>
        </button>
      ))}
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
      <div className="dash-section-header flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-zinc-100 bg-transparent px-3.5 py-3 dark:border-zinc-700/60 dark:bg-transparent sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          {Icon && (
            <span className={cn(iconBox, 'h-9 w-9', surfaceFor(Icon))}>
              <Icon aria-hidden="true" size={18} />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className={cn('text-base break-words', heading)}>{title}</h2>
            {description && (
              <p className={cn('mt-0.5 hidden break-words text-xs leading-5 sm:block', muted)}>
                {description}
              </p>
            )}
          </div>
        </div>
        {action ? <div className="max-w-full shrink-0">{action}</div> : null}
      </div>
      <div className="min-w-0 flex-1 p-3.5 sm:p-4">{children}</div>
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
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-label="Focus score out of 100"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke}
          className="stroke-zinc-200 dark:stroke-zinc-700" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          className="stroke-[#3D5875] transition-[stroke-dashoffset] duration-500 dark:stroke-[#6885A5]" />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-zinc-950 dark:text-white">
        {percent}%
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
    <div className="flex flex-col items-center justify-center dash-inner-card border border-dashed border-zinc-200 bg-zinc-50/40 px-4 py-8 text-center dark:border-zinc-700/60 dark:bg-zinc-950/20 sm:py-10">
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
  const host = useRef(null);
  useLayoutEffect(() => {
    const node = host.current;
    if (!node) return;
    const parents = [document.documentElement, document.body];
    for (let p = node.parentElement; p && p !== document.body; p = p.parentElement) {
      if (/auto|scroll/.test(getComputedStyle(p).overflowY)) parents.push(p);
    }
    const saved = parents.map(p => [p, p.style.overflowY]);
    const fit = () => {
      const bottom = window.visualViewport?.height || window.innerHeight;
      node.style.height = `${Math.max(0, Math.min(560, bottom - node.getBoundingClientRect().top - 16))}px`;
    };
    saved.forEach(([p]) => { p.style.overflowY = 'hidden'; });
    fit();
    window.addEventListener('resize', fit);
    window.visualViewport?.addEventListener('resize', fit);
    return () => {
      saved.forEach(([p, value]) => { p.style.overflowY = value; });
      window.removeEventListener('resize', fit);
      window.visualViewport?.removeEventListener('resize', fit);
    };
  }, []);
  return (
    <div ref={host} className="dash-loading-layout mt-4" aria-busy="true">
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
    'rounded-xl h-10 w-full border border-zinc-200 bg-zinc-50 px-3 text-center text-sm font-medium tabular-nums text-zinc-950 outline-none transition-colors focus:border-zinc-500 focus:bg-white focus:ring-4 focus:ring-zinc-500/15 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-white';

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
                  ? 'bg-[#3D5875] font-semibold text-white dark:bg-[#4B6582]'
                  : isSelected
                    ? 'border-[#3D5875] bg-white font-semibold text-[#3D5875] dark:border-[#6885A5] dark:bg-zinc-900 dark:text-sky-200'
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

function ProjectCard({ project, view = "grid" }) {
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
  const [ownershipTone] = projectStatusMeta(status);
  const projectId = project?.id || project?.project_id;
  const membersCount = project?.members_count ?? project?.team_size ?? project?.members?.length;
  const updatedAt = getProjectUpdatedDate(project);
  const rawProgress = project?.progress ?? project?.progress_percentage ?? project?.completion_percentage;
  const progress = getProgress(project);
  const showProgress = rawProgress != null && rawProgress !== '' && Number.isFinite(Number(rawProgress));
  const progressColor = progress === 100 || isCompletedStatus(status) ? 'bg-emerald-500' : status === 'rejected' || status === 'blocked' ? 'bg-rose-500' : ['pending','awaiting members','awaiting approval','under review','in review','submitted'].includes(status) ? 'bg-amber-500' : personal ? 'bg-violet-500' : 'bg-sky-500';

  async function copyCode(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!code) return;
    window.clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(String(code));
      setCopyDone(true);
      toast.success('Project ID copied');
      copyTimer.current = window.setTimeout(() => setCopyDone(false), 1500);
    } catch {
      setCopyDone(false);
      toast.error('Could not copy Project ID');
    }
  }

  const projectPath = projectId ? `/app/projects/${encodeURIComponent(projectId)}` : null;
  const copyButton = code && (
    <button type="button" onClick={copyCode} aria-label="Copy project ID" title="Copy project ID"
      className="inline-flex min-h-9 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 font-mono text-xs font-medium text-zinc-700 transition-colors dark:bg-zinc-800 dark:text-zinc-200 ">
      <Hash size={12} className={dashTones.violet}/><span className="truncate">{code}</span>
      {copyDone ? <CheckCircle2 size={13} className={dashTones.emerald}/> : <span className={dashTones.sky}><CopyGlyph/></span>}
    </button>
  );
  const badges = (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <WorkspaceStatusBadge status={status}/>
      {teamProject && status !== 'team project' && <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',iconSurfaces.yellow)}><Users size={12}/>Team project</span>}
      {personal && !['personal','private'].includes(status) && <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',iconSurfaces.violet)}><UserRound size={12}/>Personal project</span>}
      {faculty && <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',iconSurfaces.sky)}><GraduationCap size={12}/>Faculty</span>}
    </div>
  );
  if (view === 'list') {
    const ProjectTitle = projectPath ? Link : 'div';
    return (
      <article className={cn(card,'dash-list-row dash-project-list-row')}>
        <ProjectTitle {...(projectPath ? {to:projectPath} : {})} className="dash-list-main">
          <span className={cn(iconBox,'h-11 w-11',iconSurfaces[ownershipTone])}><FolderOpen size={20}/></span>
          <div className="min-w-0 flex-1">
            <h3 title={title} className={cn('line-clamp-2 break-words text-sm sm:text-base',heading)}>{title}</h3>
            {description && <p className={cn('mt-1 truncate text-xs',muted)}>{description}</p>}
          </div>
        </ProjectTitle>
        <div className="dash-list-meta">
          {badges}
          <div className={cn('flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 text-xs',muted)}>
            <span className="inline-flex min-w-0 items-center gap-1.5"><Layers size={13} className={dashTones.violet}/><span className="break-words">{getProjectCategory(project)}</span></span>
            {membersCount != null && <span className="inline-flex items-center gap-1.5"><Users size={13} className={dashTones.emerald}/>{membersCount} {membersCount === 1 ? 'member' : 'members'}</span>}
            {updatedAt && <span className="inline-flex items-center gap-1.5"><CalendarDays size={13} className={dashTones.sky}/>{formatDate(updatedAt)}</span>}
          </div>
          {showProgress && <div className="flex min-w-0 items-center gap-2"><div className="w-24 max-w-full"><ProgressBar value={progress} barClass={progressColor} label={`${title} progress`}/></div><span className={cn('text-xs tabular-nums',muted)}>{progress}%</span></div>}
        </div>
        <div className="dash-list-actions">
          {copyButton}
          {projectPath && <Link to={projectPath} className={cn(linkAction,'ml-auto min-h-10 whitespace-nowrap bg-white dark:bg-zinc-900')}>Open <ArrowRight size={13}/></Link>}
        </div>
      </article>
    );
  }

  return (
    <article className={cn(card, 'dash-project-card dash-interactive flex min-w-0 flex-col overflow-hidden')}>
      <div className="dash-project-head flex items-center justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className={cn(iconBox, 'h-11 w-11', iconSurfaces[ownershipTone])}>
            <FolderOpen size={21} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 title={title} className="dash-project-title line-clamp-2 break-words text-base font-semibold text-zinc-950 dark:text-white">{title}</h3>
          </div>
        </div>
        {projectId && <Link to={`/app/projects/${encodeURIComponent(projectId)}`} aria-label={`Open ${title}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-colors "><ArrowRight size={17} className="-rotate-45" /></Link>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        {badges}
        {description && <p className={cn('mt-2.5 line-clamp-2 break-words text-sm leading-6', muted)}>{description}</p>}
        {showProgress && <div className="mt-4">
          <div className="mb-2 flex items-center justify-between gap-2 text-xs"><span className={muted}>Progress</span><span className={cn('tabular-nums',heading)}>{progress}%</span></div>
          <ProgressBar value={progress} barClass={progressColor} label={`${title} progress`} />
        </div>}
        <div className="mt-auto pt-4">
          <div className="divide-y divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-800 dark:border-zinc-700/60">
            <InfoRow icon={Layers} label="Category">{getProjectCategory(project)}</InfoRow>
            <InfoRow icon={Users} label="Members">{membersCount == null ? 'Not set' : membersCount}</InfoRow>
            <InfoRow icon={CalendarDays} label="Updated">{updatedAt ? formatDate(updatedAt) : 'Not set'}</InfoRow>
          </div>
        </div>
      </div>
      <div className="dash-project-footer border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/40">
        {copyButton}
        {projectId && <Link to={`/app/projects/${encodeURIComponent(projectId)}`} className={cn(linkAction,'ml-auto bg-white dark:bg-zinc-900')}>Open <ArrowRight size={13}/></Link>}
      </div>
    </article>
  );
}

function TaskRow({ task }) {
  const deadline = getTaskDeadline(task);
  const completed = isCompletedStatus(getTaskStatus(task));
  const deadlineLabel = completed ? null : getDeadlineLabel(deadline);
  const overdue = !completed && isOverdueDeadline(deadline);

  return (
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 dash-inner-card border border-zinc-200/90 p-3 dark:border-zinc-700/60">
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={cn(
            iconBox,
            'h-9 w-9 sm:h-10 sm:w-10',
            overdue ? iconSurfaces.rose : iconSurfaces.sky,
          )}
        >
          <ClipboardList size={16} />
        </div>
        <div className="min-w-0">
          <p className="line-clamp-1 break-words text-sm font-semibold text-zinc-900 dark:text-white">
            {getTaskTitle(task)}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <StatusPill status={getTaskStatus(task)} />
            {deadline && <span className={cn('hidden text-xs sm:inline', muted)}>{formatDate(deadline)}</span>}
          </div>
        </div>
      </div>

      {deadlineLabel && (
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold',
            overdue
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
              : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200',
          )}
        >
          {deadlineLabel}
        </span>
      )}
    </div>
  );
}

function NextDeadlineCard({ item, timeline = [] }) {
  return (
    <SectionCard title="Upcoming deadlines" icon={Flag} description="Closest project & task due dates.">
      {item ? (
        <div className="space-y-3">
          <div className="flex items-start gap-3 dash-inner-card border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-700/60 dark:bg-zinc-950/50">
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
                    className="flex items-center justify-between gap-2 rounded-full border border-zinc-200 px-3.5 py-2 text-xs dark:border-zinc-700/60"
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
  return <Link to={to} className={linkAction}><span>{children}</span><ArrowRight size={13} /></Link>;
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

function MeetingSummary({ meetings, query, studentId }) {
  const now = new Date();
  const next = meetings.filter(m => normalizeStatus(m.status) === 'scheduled' && m.meeting_date && `${m.meeting_date}T${String(m.end_time || m.start_time || '23:59').slice(0,5)}` >= `${dayKey(now)}T${now.toTimeString().slice(0,5)}`)
    .sort((a,b) => `${a.meeting_date}T${a.start_time || ''}`.localeCompare(`${b.meeting_date}T${b.start_time || ''}`))[0];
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
  const response = next ? meetingResponse(next, studentId) : null;
  const needsResponse = ['pending', 'awaiting', 'awaiting response'].includes(response);
  const nextDate = next ? toDate(next.meeting_date) : null;
  return (
    <SectionCard title="Meeting room" icon={CalendarDays} description="Supervision and meeting invitations" action={<ViewModule to="/app/meetings" />}>
      {query.data === undefined ? <ModuleMessage query={query} empty="No meetings yet." /> : (
        <div className="space-y-4">
          {pending > 0 && (
            <Link to="/app/meetings" className={cn('flex items-center justify-between gap-2 dash-inner-card border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs font-semibold dark:border-amber-500/30 dark:bg-amber-500/10',dashTones.amber)}>
              <span className="flex min-w-0 items-center gap-2"><Bell size={16}/>{pending} {pending===1?'invitation needs':'invitations need'} a response</span><ArrowRight size={15}/>
            </Link>
          )}
          {next ? (
            <article className={cn(card,'dash-preview-card overflow-hidden')}>
              <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className={cn(iconBox,'h-11 w-11 flex-col',iconSurfaces.sky)}>
                    {nextDate ? <><span className="text-[10px] font-semibold uppercase leading-none">{nextDate.toLocaleDateString('en-IN',{month:'short'})}</span><span className="mt-0.5 text-lg font-bold leading-none tabular-nums">{nextDate.getDate()}</span></> : <CalendarDays size={20}/>}
                  </div>
                  <div className="min-w-0 flex-1"><h3 className={cn('text-base break-words',heading)}>{next.title || 'Scheduled meeting'}</h3><p className={cn('mt-0.5 text-[11px]',muted)}>Next meeting</p></div>
                </div>
                <Link to={next.id ? `/app/meetings/${encodeURIComponent(next.id)}` : '/app/meetings'} aria-label="Open meeting" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 "><ArrowRight size={17} className="-rotate-45"/></Link>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <StatusPill status={next.status}/>
                  <StatusPill status={response}/>
                </div>
                <MeetingPreviewMeta icon={CalendarDays} label="Date">{nextDate ? formatDate(next.meeting_date) : 'Not set'}</MeetingPreviewMeta>
                <MeetingPreviewMeta icon={Clock} label="Time">{[next.start_time,next.end_time].filter(Boolean).map(t=>String(t).slice(0,5)).join(' – ') || 'Not set'}</MeetingPreviewMeta>
                <MeetingPreviewMeta icon={UserRound} label="Mentor">{next.mentor_name || 'Unassigned'}</MeetingPreviewMeta>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/60">
                <Link to={next.id ? `/app/meetings/${encodeURIComponent(next.id)}` : '/app/meetings'} className={cn(linkAction,'bg-white dark:bg-zinc-900')}>{needsResponse ? 'View invitation' : 'Open meeting'} <ArrowRight size={13}/></Link>
              </div>
            </article>
          ) : <EmptyState icon={CalendarDays} title="No upcoming meetings" description="New meeting invitations will appear here." />}
          {meetings.length > 0 && <div className="space-y-2 px-1">
            <div role="img" aria-label={items.map(item => `${item.label}: ${item.count}`).join(', ')} className="flex h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
              {items.filter(item=>item.count>0).map(item=><span key={item.label} className={item.shade} style={{width:`${item.count / meetings.length * 100}%`}}/>)}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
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

function DashboardGroupCard({ group: sourceGroup, view = "grid", userId }) {
  const [showDetails, setShowDetails] = useState(false);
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
  const title = group.name || group.group_name || group.title || group.project_title || 'Untitled group';
  const faculty = group.faculty || group.supervisor || group.faculty_name || group.supervisor_name ||
    group.mentor || group.coordinator_name || group.faculty_details || group.assigned_faculty;
  const supervisor = typeof faculty === 'string' ? faculty.trim() : faculty?.full_name || faculty?.name ||
    faculty?.display_name || faculty?.coordinator_name || faculty?.email;
  const rawBranch = group.branch || group.department || group.stream || group.discipline;
  const branch = typeof rawBranch === 'object' ? rawBranch?.name || rawBranch?.code : rawBranch;
  const semester = group.semester ?? group.sem;
  const semesterLabel = semester != null && semester !== '' ? `Semester ${String(semester).replace(/^semester\s*/i,'')}` : null;
  const academic = [branch, semesterLabel].filter(Boolean).join(' · ');
  const session = group.session_year || group.academic_session || group.session || group.academicSession;
  const academicYear = group.academic_year || group.academicYear || group.year;
  const updated = group.updated_at || group.last_updated || group.created_at;
  const rawDeadline = group.submission_deadline || group.deadline || group.due_date || group.ends_at || group.end_date;
  const deadline = toDate(rawDeadline);
  const lifecycle = normalizeStatus(group.status || group.state, 'active');
  const expired = lifecycle === 'expired' || Boolean(deadline && (typeof rawDeadline === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawDeadline)
    ? daysFromToday(rawDeadline) < 0 : deadline.getTime() < Date.now()));
  const status = expired ? 'expired' : ['closed','archived','cancelled','inactive'].includes(lifecycle) ? lifecycle : 'active';
  const submission = normalizeStatus(group.submission_status, '');
  const accepted = ['accepted','approved','accepted final','final approved','approved final'].includes(submission);
  const rejected = ['rejected','declined','denied'].includes(submission);
  const pending = pendingStatuses.includes(submission);
  const revision = normalizeStatus(group.submission_resubmission_status, '');
  const approval = statusUnknown ? checking ? 'checking status' : 'unavailable'
    : accepted ? 'accepted' : rejected ? 'rejected' : pending ? 'waiting for project approval' : submission && submission !== 'draft' ? submission : 'not submitted';
  const editApproval = (statusUnknown || (pending && revisionUnknown)) ? checking ? 'checking status' : 'unavailable'
    : pending && ['pending','requested','resubmission requested'].includes(revision) ? 'waiting for resubmission approval'
    : pending && ['approved','accepted'].includes(revision) ? 'editing available'
    : pending && ['rejected','declined','denied'].includes(revision) ? 'edit declined' : 'not requested';
  const description = group.description || group.short_description || group.project_description;
  const submissionTitle = group.submission_project_title;
  const hasSubmission = accepted || rejected || pending || Boolean(submission && submission !== 'draft');
  const canOpen = Boolean(path && (!expired || hasSubmission) && (!statusUnknown || !expired));
  const actionLabel = hasSubmission ? 'View submission' : 'Open group';
  const canRequestApproval = Boolean(path && pending && !revisionUnknown && !statusUnknown && submission === 'submitted' && !['pending','requested','resubmission requested','approved','accepted','rejected','declined'].includes(revision));
  const approvalAction = canRequestApproval && <Link to={`${path}#request-approval`} className={cn(linkAction,'min-h-10 justify-center text-center')}><FileText size={13}/>Request approval</Link>;
  const retryStatus = async () => {
    const result = await details.refetch({cancelRefetch:false});
    if (result.isError) toast.error('Could not refresh group status');
    else toast.success('Group status refreshed');
  };
  const action = statusUnknown && path
    ? <button type="button" onClick={retryStatus} disabled={checking || !userId} className={cn(linkAction,'justify-center min-h-10 disabled:opacity-100')}>{checking ? <><RunningRabbit size={24} running eyeColor="currentColor"/> Checking…</> : 'Retry status'}</button>
    : canOpen ? <Link to={path} aria-label={`${actionLabel}: ${title}`} className={cn(linkAction,'justify-center min-h-10 bg-white dark:bg-zinc-900')}><span>{actionLabel}</span><ArrowRight size={13}/></Link>
    : <span aria-disabled="true" className={cn(linkAction,'min-h-10 justify-center cursor-not-allowed', expired && 'border-0 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300')}>{expired ? <><ExpiredWarning size={14}/> Expired</> : 'Unavailable'}</span>;
  const approvalRows = (
    <dl aria-label="Approval status" className="dash-group-approvals min-w-0 space-y-2 border border-zinc-200/80 bg-zinc-50/70 px-3 py-2.5 dark:border-zinc-700/60 dark:bg-zinc-950/20">
      <div className="dash-group-approval"><dt className={cn('text-xs font-medium',muted)}>Final project approval</dt><dd className="m-0 min-w-0"><StatusPill status={approval}/></dd></div>
      {!accepted && <div className="dash-group-approval"><dt className={cn('text-xs font-medium',muted)}>Resubmission approval</dt><dd className="m-0 min-w-0"><StatusPill status={editApproval}/></dd></div>}
      {!statusUnknown && pending && revisionUnknown && !checking && path && <button type="button" disabled={!userId} onClick={retryStatus} className={cn(linkAction,'min-h-8')}>Retry approval status</button>}
    </dl>
  );
  const metadata = (
    <div className="min-w-0 divide-y divide-zinc-100 dark:divide-zinc-700/60">
      <InfoRow icon={UserRound} label="Supervisor">{supervisor || 'Not assigned'}</InfoRow>
      <InfoRow icon={CalendarDays} label="Deadline" filled={Boolean(deadline)}><span className={expired ? dashTones.rose : undefined}>{deadline ? formatDate(rawDeadline) : 'No deadline set'}</span></InfoRow>
      {submissionTitle && <InfoRow icon={FileText} label="Submission"><span className="break-words">{submissionTitle}</span></InfoRow>}
    </div>
  );
  const extra = (
    <div className="dash-group-details-grid min-w-0">
      {branch && <InfoRow icon={BookOpen} label="Branch">{branch}</InfoRow>}
      {semesterLabel && <InfoRow icon={GraduationCap} label="Semester">{semesterLabel}</InfoRow>}
      {session && <InfoRow icon={CalendarDays} label="Session">{session}</InfoRow>}
      {academicYear && <InfoRow icon={Layers} label="Academic year">{academicYear}</InfoRow>}
      <InfoRow icon={Clock} label="Last updated">{updated ? formatDate(updated) : 'Not available'}</InfoRow>
    </div>
  );
  const titleContent = (
    <>
      <span className={cn(iconBox,'h-11 w-11',iconSurfaces.sky)}><Users size={20}/></span>
      <div className="min-w-0 flex-1">
        <h3 title={title} className={cn('line-clamp-2 break-words text-sm leading-snug sm:text-base',heading)}>{title}</h3>
        {academic && <p className={cn('mt-1 break-words text-xs',muted)}>{academic}</p>}
      </div>
    </>
  );
  const TitleRoot = canOpen && !statusUnknown ? Link : 'div';
  const moreButton = (
    <button type="button" aria-expanded={showDetails} onClick={() => setShowDetails(value => !value)} className={cn(linkAction,'min-h-10 justify-center bg-transparent')}>
      {showDetails ? 'Fewer details' : 'More details'}<ChevronRight size={13} className={cn('dash-chevron', showDetails ? '-rotate-90' : 'rotate-90')}/>
    </button>
  );
  if (view === 'list') {
    return (
      <article className={cn(card,'dash-list-row dash-group-list-row')}>
        <div className="dash-group-list-core">
          <div className="min-w-0 space-y-2">
            <div className="dash-group-list-title">
              <TitleRoot {...(canOpen && !statusUnknown ? {to:path} : {})} className="dash-list-main">{titleContent}</TitleRoot>
              <StatusPill status={status}/>
            </div>
            {description && <p className={cn('line-clamp-2 break-words text-xs leading-5',muted)}>{description}</p>}
          </div>
          <div className="min-w-0">{metadata}</div>
          <div className="min-w-0">{approvalRows}</div>
          <div className="dash-list-actions">{action}{moreButton}{approvalAction}</div>
        </div>
        <div data-open={showDetails} aria-hidden={!showDetails} ref={node => { if (node) node.inert = !showDetails; }} className="dash-disclosure dash-group-extra">
          <div className="dash-disclosure-inner"><div className="rounded-[22px] border border-zinc-200/80 px-3.5 dark:border-zinc-700/60">{extra}</div></div>
        </div>
      </article>
    );
  }
  return (
    <article className={cn(card,'dash-preview-card dash-group-card flex flex-col overflow-hidden')}>
      <div className="dash-group-head flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-100 px-4 py-3.5 dark:border-zinc-700/60 sm:px-5">
        <TitleRoot {...(canOpen && !statusUnknown ? {to:path} : {})} className="flex min-w-0 flex-1 items-center gap-3">{titleContent}</TitleRoot>
        <StatusPill status={status}/>
      </div>
      <div className="dash-group-body flex flex-1 flex-col p-4 sm:p-5">
        {description && <p className={cn('mb-2 line-clamp-2 break-words text-sm leading-6',muted)}>{description}</p>}
        {metadata}
        <div className="mt-auto pt-3">{approvalRows}</div>
        <div data-open={showDetails} aria-hidden={!showDetails} ref={node => { if (node) node.inert = !showDetails; }} className="dash-disclosure">
          <div className="dash-disclosure-inner">{extra}</div>
        </div>
      </div>
      <div className="dash-group-footer border-t border-zinc-100 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/40 sm:px-5">
        {moreButton}{action}{approvalAction}
      </div>
    </article>
  );
}

function DashboardGroups({ groups, query, userId }) {
  const [limit, setLimit] = useState(3);
  const [view, setView] = useState('grid');
  return (
    <SectionCard className="dash-group-preview" title="Submission groups" description={`${groups.length} available groups`} icon={Users} action={<div className="dash-view-tools"><DashboardViewToggle view={view} onChange={setView} name="Groups"/><ViewModule to="/app/groups"/></div>}>
      {query.data === undefined || !groups.length ? <ModuleMessage query={query} empty="No submission groups available."/> : (
        <div className="space-y-3">
          <SmoothList className={view === 'list' ? 'dash-list-view' : 'dash-group-preview-grid'}>
            {sortByRecent(groups).slice(0, limit).map((group, index) => <DashboardGroupCard key={group.id ?? group.group_id ?? group._id ?? index} group={group} view={view} userId={userId}/>)}
          </SmoothList>
          <SeeMore total={groups.length} limit={limit} setLimit={setLimit} initial={3}/>
        </div>
      )}
    </SectionCard>
  );
}

function ModulePreview({ title, description, icon, to, query, items, getTitle, getDetail, getDescription, getStatus, empty, onOpenItem }) {
  const [limit, setLimit] = useState(2);
  const difficultyCounts = useMemo(() => {
    const counts = { easy: 0, medium: 0, advanced: 0 };
    for (const item of items || []) {
      const lvl = normalizeStatus(item?.difficulty || item?.level || item?.difficulty_level, '');
      if (['easy', 'beginner'].includes(lvl)) counts.easy += 1;
      else if (['advanced', 'hard', 'expert'].includes(lvl)) counts.advanced += 1;
      else if (lvl) counts.medium += 1;
    }
    return counts;
  }, [items]);

  return (
    <SectionCard className="dash-ideas-panel" title={title} description={description} icon={icon} action={<ViewModule to={to}/>}>
      {query.data === undefined || !items.length ? <ModuleMessage query={query} empty={empty}/> : (
        <div className="space-y-3">
          <div className="dash-idea-total border border-zinc-200/90 bg-zinc-50 px-4 py-3 dark:border-zinc-700/60 dark:bg-zinc-800/40">
            <span className={cn('text-sm font-medium', muted)}>Total available</span>
            <div className="dash-idea-counts">
              {difficultyCounts.easy > 0 && <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap', iconSurfaces.emerald)}>{difficultyCounts.easy} easy</span>}
              {difficultyCounts.medium > 0 && <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap', iconSurfaces.amber)}>{difficultyCounts.medium} mid</span>}
              {difficultyCounts.advanced > 0 && <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap', iconSurfaces.rose)}>{difficultyCounts.advanced} advanced</span>}
            </div>
            <span className={cn('dash-idea-number text-xl font-bold tabular-nums', heading)}>{items.length}</span>
          </div>

          <SmoothList as="ul" className="space-y-3">
            {items.slice(0, limit).map((item, index) => {
              const id = item?.id || item?.idea_id || item?.slug;
              const itemHref = id ? `${to}/${encodeURIComponent(id)}` : to;
              const category = typeof item?.category === 'object'
                ? item?.category?.name
                : item?.category || item?.category_name;
              const level = item?.difficulty || item?.level || item?.difficulty_level;
              const summary = getDescription?.(item) || item?.short_description || item?.summary || item?.description;
              const detailText = getDetail?.(item) || [category, level].filter(Boolean).join(' · ');

              return (
                <li
                  key={id || index}
                  className="dash-idea-card border border-zinc-200/90 bg-white dark:border-zinc-700/60 dark:bg-zinc-900 "
                >
                  <Link
                    to={itemHref}
                    state={onOpenItem ? { idea: item } : undefined}
                    onClick={(e) => {
                      if (!onOpenItem) return;
                      e.preventDefault();
                      onOpenItem(item);
                    }}
                    className="flex min-w-0 items-start gap-3 p-3.5 sm:p-4"
                  >
                    <span className={cn(iconBox, 'mt-0.5 h-10 w-10', surfaceFor(icon))}>
                      {ReactIcon(icon)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn('break-words text-sm font-semibold leading-snug', heading)}>
                          {getTitle(item)}
                        </p>
                        <ArrowRight size={15} className="mt-0.5 shrink-0 text-zinc-400" aria-hidden="true" />
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        <DifficultyPill level={level} />
                        {category && (
                          <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            {category}
                          </span>
                        )}
                        {!level && detailText && (
                          <span className={cn('text-xs', muted)}>{detailText}</span>
                        )}
                        {getStatus?.(item) && <StatusPill status={getStatus(item)} />}
                      </div>

                      {summary && (
                        <p className={cn('mt-2 line-clamp-2 text-xs leading-5', muted)}>
                          {summary}
                        </p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </SmoothList>
          <SeeMore total={items.length} limit={limit} setLimit={setLimit} initial={2}/>
        </div>
      )}
    </SectionCard>
  );
}

function ReactIcon(Icon) { return <Icon size={15} aria-hidden="true"/>; }

function InboxSummary({ invitations, notifications, invitationsQuery, notificationsQuery, pendingInvitations, unreadNotifications, joinRequests }) {
  return (
    <SectionCard title="Inbox & notifications" description="Project invitations and workspace updates" icon={Bell}>
      <div className="space-y-3">
        <div className="dash-inbox-card dash-inner-card border border-zinc-200/90 bg-white dark:border-zinc-700/60 dark:bg-zinc-900">
          <div className="dash-inbox-head flex min-w-0 flex-wrap items-center justify-between gap-2">
            <h3 className={cn('flex items-center gap-2 text-sm',heading)}><Mail size={16} className={dashTones.sky}/> Invitations</h3><ViewModule to="/app/invitations"/>
          </div>
          <InfoRow icon={Clock} label="Awaiting response" filled={pendingInvitations.length > 0}>{invitationsQuery.isSuccess ? pendingInvitations.length : '—'}</InfoRow>
          <InfoRow icon={Users} label="Incoming join requests" filled={joinRequests.received.some(r => r.status === 'pending')}>{joinRequests.query.isSuccess ? joinRequests.received.filter(r => r.status === 'pending').length : '—'}</InfoRow>
          <InfoRow icon={Clock} label="My pending requests" filled={joinRequests.sent.some(r => r.status === 'pending')}>{joinRequests.query.isSuccess ? joinRequests.sent.filter(r => r.status === 'pending').length : '—'}</InfoRow>
          <InfoRow icon={Users} label="Total invitations" filled={invitations.length > 0}>{invitationsQuery.isSuccess ? invitations.length : '—'}</InfoRow>
        </div>
        <div className="dash-inbox-card dash-inner-card border border-zinc-200/90 bg-white dark:border-zinc-700/60 dark:bg-zinc-900">
          <div className="dash-inbox-head flex min-w-0 flex-wrap items-center justify-between gap-2">
            <h3 className={cn('flex items-center gap-2 text-sm',heading)}><Bell size={16} className={dashTones.amber}/> Notifications</h3><ViewModule to="/app/notifications"/>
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
          value > 0 && 'border-[#3D5875] bg-zinc-100 text-zinc-950 dark:border-[#6885A5] dark:bg-zinc-700 dark:text-white',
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
      <section className={cn(card, 'p-4 sm:px-5 sm:py-5')}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="dash-header-main flex min-w-0 items-center gap-3.5 sm:gap-4">
            <span className={cn(iconBox, 'h-12 w-12 ring-2 ring-zinc-100 dark:ring-zinc-800 sm:h-14 sm:w-14', iconSurfaces.neutral)}>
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
              <Hash size={15} />
              <span>Join ID</span>
            </Link>
            <DashboardRefreshButton busy={isRefreshing} onClick={refetchAll} />
            <Link to="/app/projects/new" className={cn(primaryButton, 'dash-new-project px-3')}>
              <Plus size={15} />
              <span>New Project</span>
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
          <Link to="/app/meetings" className={secondaryButton}><CalendarDays size={15} className={dashTones.sky}/>Meetings</Link>
          <Link to="/app/ideas" className={secondaryButton}><Lightbulb size={15} className={dashTones.amber}/>Ideas</Link>
          <Link to="/app/groups" className={secondaryButton}><Users size={15} /><span>My Groups</span></Link>
          <Link to="/app/profile" className={secondaryButton}><UserRound size={15} /><span>Profile</span></Link>
          <Link to="/app/settings" className={secondaryButton}><Settings size={15} /><span>Settings</span></Link>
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
          description={`${filteredProjects.length} of ${projects.length} projects · ${teamProjectsCount} team · ${personalProjectsCount} personal`}
          action={
            <div className="dash-view-tools">
              <DashboardViewToggle view={projectView} onChange={setProjectView} name="Projects"/>
              <Link to="/app/projects" className={linkAction}>
                <span>View all</span>
                <ArrowRight size={13}/>
              </Link>
            </div>
          }
        >
          {projects.length > 0 && (
            <div className="dash-workspace-toolbar mb-3.5 min-w-0">
              <div className="dash-workspace-filters">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'team', label: `Team (${teamProjectsCount})` },
                  { id: 'personal', label: `Personal (${personalProjectsCount})` },
                  { id: 'active', label: 'Active' },
                  { id: 'review', label: 'Review' },
                  { id: 'completed', label: 'Done' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={projectFilter === tab.id}
                    onClick={() => setProjectFilter(tab.id)}
                    className={pillButton(projectFilter === tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <label className="flex min-h-10 min-w-[9rem] flex-1 items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 text-zinc-900 focus-within:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950/60 dark:text-white">
                <Search size={15} className={cn("shrink-0", projectSearch.trim() ? "text-sky-600 dark:text-sky-300" : "text-zinc-400")} />
                <input
                  type="search"
                  value={projectSearch}
                  onChange={(event) => setProjectSearch(event.target.value)}
                  placeholder="Search workspaces..."
                  aria-label="Search workspaces"
                  className="dashboard-search-input w-full min-h-9 min-w-0 flex-1 p-0 text-base placeholder:text-zinc-500 sm:text-sm"
                />
              </label>
            </div>
          )}

          {!projectDataReady ? (
            <ModuleMessage query={projectsQuery} empty="No projects yet." />
          ) : filteredProjects.length > 0 ? (
            <SmoothList className={projectView === 'list' ? 'dash-list-view' : 'dash-project-grid'}>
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
          title="Your tasks"
          icon={ClipboardList}
          description="Recent work and upcoming due dates."
          action={
            <Link to="/app/tasks" className={linkAction}>
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          }
        >
          <div className="mb-3.5 flex flex-wrap gap-1.5">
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
            <SmoothList className="space-y-2">
              {displayedTasks.slice(0, taskLimit).map((task, i) => (
                <TaskRow key={task.id || i} task={task} />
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
              <div className="dash-inner-card bg-zinc-50 p-3 dark:bg-zinc-950/60">
                <p className={cn('text-xs', muted)}>Overdue</p>
                <p className="mt-1 text-lg font-bold tabular-nums text-zinc-950 dark:text-white">{overdueCount}</p>
              </div>
              <div className="dash-inner-card bg-zinc-50 p-3 dark:bg-zinc-950/60">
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
            <Link to="/app/tasks" className={linkAction}>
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
                    ? 'border-[#3D5875] bg-[#3D5875] text-white dark:border-[#6885A5] dark:bg-[#4B6582]'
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
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowUp, Mic, Square, SquarePen, Volume2, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../features/auth/AuthContext';
import { publishPrefill } from '../../lib/assistantPrefill';

const workspaceRoutes = {
  student: {
    dashboard: '/app/dashboard', groups: '/app/groups', projects: '/app/projects',
    meetings: '/app/meetings', tasks: '/app/tasks',
  },
  faculty: {
    dashboard: '/faculty/dashboard', groups: '/faculty/groups',
    meetings: '/faculty/meetings', 'student-lookup': '/faculty/student-lookup',
  },
};

const formRoutes = {
  student: { profile: '/app/profile', project: '/app/projects/new' },
  faculty: { profile: '/faculty/profile' },
};

const requiredGroupFields = {
  title: 'Group title',
  academic_year: 'Academic year',
  session_year: 'Session',
  semester: 'Semester',
  branch: 'Branch',
};

const suggestions = {
  groups: { student: 'How do I submit a project in My Groups?', faculty: 'How do I create a submission group?' },
  projects: { student: 'How do I start a project?', faculty: 'Where do I review projects?' },
  meetings: { student: 'How do I accept a meeting invite?', faculty: 'How do I schedule a meeting?' },
  tasks: { student: 'Where do I see pending tasks?', faculty: 'Where can I review project progress?' },
  dashboard: { student: 'How do I start a project?', faculty: 'How do I create a submission group?' },
};

const shortcuts = {
  student: 'Open my meetings',
  faculty: 'Open student lookup',
};

const DEVANAGARI = /[\u0900-\u097f]/u;

/* Brand mark: two nodes joined by a flow line, ending in a spark. */
function Mark({ size = 40, className = '' }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`grid shrink-0 place-items-center rounded-[28%] bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 ${className}`}
    >
      <svg viewBox="0 0 24 24" width={size * 0.58} height={size * 0.58} fill="none"
        stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="5.5" cy="17.5" r="1.9" fill="currentColor" stroke="none" />
        <path d="M7.4 17.5h3.6a3 3 0 0 0 3-3v-1.8a3 3 0 0 1 3-3h1.2" />
        <path d="M19 4.6v3.8M17.1 6.5h3.8" className="text-violet-300 dark:text-violet-600" />
      </svg>
    </span>
  );
}

function IconButton({ className = '', ...props }) {
  return (
    <button
      type="button"
      className={`grid h-9 w-9 place-items-center rounded-xl text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 dark:focus-visible:outline-white ${className}`}
      {...props}
    />
  );
}

export default function ResearchFlowChat({ workspace }) {
  const { pathname, search } = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const lastProjectId = useRef(null);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const deleteInFlight = useRef(false);
  const routeProjectId = pathname.match(/^\/app\/projects\/([a-f\d-]{36})(?:\/|$)/i)?.[1];
  const section = pathname.split('/')[2] || 'dashboard';
  const page = Object.hasOwn(suggestions, section) ? section : 'workspace';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState('hi-IN');
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [serverVoice, setServerVoice] = useState(false);
  const recorder = useRef(null);
  const voiceSession = useRef(null);
  const speechReply = useRef(null);
  const SpeechRecognition = typeof window === 'undefined' ? undefined
    : window.SpeechRecognition || window.webkitSpeechRecognition;
  const canRecord = typeof window !== 'undefined'
    && Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder)
    && typeof api.transcribeAudio === 'function';
  const voiceSupported = Boolean(SpeechRecognition) || canRecord;
  const launcher = useRef(null);
  const composer = useRef(null);
  const transcript = useRef(null);
  const pending = useRef(null);
  const groupDraft = useRef(null);

  const starter = (suggestions[page] || suggestions.dashboard)[workspace];
  const starters = [starter, shortcuts[workspace]].filter(Boolean);

  useEffect(() => () => {
    pending.current?.abort();
    const recognition = voiceSession.current;
    voiceSession.current = null;
    recognition?.abort();

    const rec = recorder.current;
    recorder.current = null;
    if (rec && rec.state !== 'inactive') rec.stop();

    if (speechReply.current) {
      speechReply.current = null;
      window.speechSynthesis?.cancel();
    }
  }, []);

  useEffect(() => {
    if (!open || !window.matchMedia('(min-width: 640px)').matches) return undefined;
    const frame = requestAnimationFrame(() => composer.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    const node = transcript.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, busy, open]);

  /* Grow the composer with its content, up to a limit. */
  useEffect(() => {
    const node = composer.current;
    if (!node) return;
    node.style.height = 'auto';
    node.style.height = `${Math.min(node.scrollHeight, 132)}px`;
  }, [input, open]);

  function cancelDictation() {
    const recognition = voiceSession.current;
    voiceSession.current = null;
    recognition?.abort();

    const rec = recorder.current;
    recorder.current = null;
    if (rec && rec.state !== 'inactive') rec.stop();

    setListening(false);
  }

  function stopReply() {
    if (!speechReply.current) return;
    speechReply.current = null;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  function close() {
    cancelDictation();
    stopReply();
    setOpen(false);
    launcher.current?.focus();
  }

  function resetChat() {
    pending.current?.abort();
    pending.current = null;
    cancelDictation();
    stopReply();
    groupDraft.current = null;
    setMessages([]);
    lastProjectId.current = null;
    setDeleteTarget(null);
    setMode(null);
    setInput('');
    setError('');
    setVoiceError('');
    setBusy(false);
    composer.current?.focus();
  }

  /* Fallback: record audio locally and let the backend turn it into text. */
  async function startRecording() {
    if (!canRecord) return;
    stopReply();
    setVoiceError('');

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      setVoiceError('Allow microphone access in your browser to use voice input.');
      return;
    }

    const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']
      .find((type) => window.MediaRecorder.isTypeSupported?.(type));
    const rec = new window.MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    const limit = setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 60000);
    recorder.current = rec;

    rec.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
    rec.onstop = async () => {
      clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      if (recorder.current !== rec) return;
      recorder.current = null;
      setListening(false);

      const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
      if (!blob.size) return;

      setTranscribing(true);
      try {
        const { text } = await api.transcribeAudio(blob, voiceLanguage);
        if (text?.trim()) {
          setInput((previous) => [previous.trimEnd(), text.trim()].filter(Boolean).join(' ').slice(0, 2000));
        } else {
          setVoiceError('No speech was detected. Tap the microphone and try again.');
        }
      } catch (requestError) {
        setVoiceError(requestError.message || 'Could not convert your voice to text. You can still type your message.');
      } finally {
        setTranscribing(false);
      }
    };

    try {
      rec.start();
      setListening(true);
    } catch {
      recorder.current = null;
      stream.getTracks().forEach((track) => track.stop());
      setVoiceError('The microphone could not start. Try again or type your message.');
    }
  }

  function toggleDictation() {
    if (recorder.current) {
      recorder.current.stop();
      return;
    }

    if (voiceSession.current) {
      voiceSession.current.stop();
      return;
    }

    if (serverVoice || !SpeechRecognition) {
      startRecording();
      return;
    }

    stopReply();
    setVoiceError('');

    const recognition = new SpeechRecognition();
    const existingText = input.trimEnd();
    recognition.lang = voiceLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    voiceSession.current = recognition;

    recognition.onresult = (event) => {
      if (voiceSession.current !== recognition) return;

      const text = Array.from(event.results, (result) => result[0].transcript)
        .join(' ')
        .trim();

      setInput([existingText, text].filter(Boolean).join(' ').slice(0, 2000));
    };

    recognition.onerror = (event) => {
      if (voiceSession.current !== recognition) return;

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('Allow microphone access in your browser to use voice input.');
      } else if (event.error === 'no-speech') {
        setVoiceError('No speech was detected. Tap the microphone and try again.');
      } else if (event.error === 'network') {
        voiceSession.current = null;
        setListening(false);
        if (canRecord) {
          setServerVoice(true);
          startRecording();
        } else {
          setVoiceError('Your browser cannot reach its speech service. Check your connection or VPN, try Chrome, or type your message.');
        }
      } else if (event.error !== 'aborted') {
        setVoiceError('Voice input is unavailable right now. You can still type your message.');
      }
    };

    recognition.onend = () => {
      if (voiceSession.current !== recognition) return;
      voiceSession.current = null;
      setListening(false);
    };

    try {
      recognition.start();
      setListening(true);
    } catch {
      voiceSession.current = null;
      setVoiceError('The microphone could not start. Try again or type your message.');
    }
  }

  function toggleReply() {
    if (speechReply.current) {
      stopReply();
      return;
    }

    const latestReply = messages.findLast(({ role }) => role === 'assistant');
    if (!latestReply || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;

    cancelDictation();
    setVoiceError('');
    const utterance = new window.SpeechSynthesisUtterance(latestReply.content);
    utterance.lang = DEVANAGARI.test(latestReply.content) ? 'hi-IN' : 'en-IN';
    speechReply.current = utterance;

    const finish = () => {
      if (speechReply.current !== utterance) return;
      speechReply.current = null;
      setSpeaking(false);
    };

    utterance.onend = finish;
    utterance.onerror = () => {
      if (speechReply.current !== utterance) return;
      finish();
      setVoiceError('The browser could not read this reply aloud.');
    };

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  async function confirmProjectDelete() {
    if (!deleteTarget || deleteInFlight.current) return;
    deleteInFlight.current = true;
    setDeletingProject(true);
    setError('');
    try {
      await api.deleteProject(deleteTarget.projectId);
      setMessages((previous) => [...previous, {
        role: 'assistant', content: `Deleted “${deleteTarget.title}”.`,
      }]);
      if (lastProjectId.current === deleteTarget.projectId) lastProjectId.current = null;
      if (routeProjectId === deleteTarget.projectId) navigate('/app/projects');
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: ['projects'] });
      void queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete the project.');
    } finally {
      deleteInFlight.current = false;
      setDeletingProject(false);
    }
  }

  async function send(question) {
    const content = question.trim();
    if (!content || deleteInFlight.current || pending.current || voiceSession.current || recorder.current || transcribing) return;
    stopReply();
    setVoiceError('');

    const controller = new AbortController();
    pending.current = controller;
    const history = [...messages.slice(-8), { role: 'user', content }];
    setBusy(true);
    setError('');
    setInput('');
    setMessages(history);

    try {
      const result = await api.askWorkspaceAssistant({
        page,
        locale: DEVANAGARI.test(content) ? 'hi' : 'en',
        messages: history,
        currentProjectId: workspace === 'student' ? routeProjectId || lastProjectId.current || undefined : undefined,
      }, controller.signal);
      if (controller.signal.aborted) return;
      setMode(result.mode);
      let reply = result.reply;

      const action = result.action;
      if (action?.type === 'project_delete_confirmation' && workspace === 'student') {
        if (/^[a-f\d-]{36}$/i.test(action.projectId)) setDeleteTarget(action);
      }
      if (action?.type === 'project_result' && workspace === 'student') {
        const { projectId } = action;
        if (/^[a-f\d-]{36}$/i.test(projectId)) {
          lastProjectId.current = projectId;
          if (action.refreshTasks) {
            void queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
            void queryClient.invalidateQueries({ queryKey: ['progress', projectId] });
            void queryClient.invalidateQueries({ queryKey: ['activity', projectId] });
            void queryClient.invalidateQueries({ queryKey: ['my-tasks'] });
          }
          if (action.refreshLinks) void queryClient.invalidateQueries({ queryKey: ['links', projectId] });
          if (action.refreshProject) {
            void queryClient.invalidateQueries({ queryKey: ['project', projectId] });
            void queryClient.invalidateQueries({ queryKey: ['projects'] });
          }
          if (action.open) {
            const params = new URLSearchParams(routeProjectId === projectId ? search : '');
            if (['overview', 'tasks', 'team', 'tech', 'files', 'links', 'activity'].includes(action.tab)) {
              if (action.tab === 'overview') params.delete('tab');
              else params.set('tab', action.tab);
            }
            const suffix = params.toString();
            const target = `/app/projects/${encodeURIComponent(projectId)}${suffix ? `?${suffix}` : ''}`;
            if (target !== pathname + search) navigate(target);
          }
        }
      }
      if (action?.type === 'navigate') {
        const routes = workspaceRoutes[workspace];
        if (Object.hasOwn(routes, action.destination)) navigate(routes[action.destination]);
      }
      if (action?.type === 'fill_form') {
        const route = formRoutes[workspace]?.[action.form];
        if (route && user?.id) {
          const prefill = publishPrefill(action.form, {
            fields: action.fields || {},
            overwrite: Boolean(action.overwrite),
          }, user.id);
          if (!prefill.appliesImmediately) navigate(route);

          const outcome = await prefill.result;
          if (controller.signal.aborted) return;

          if (outcome.status === 'applied' && outcome.count > 0) {
            reply = DEVANAGARI.test(content)
              ? `${outcome.count} field(s) भर गईं। Review करके Save दबाएँ।`
              : `Filled ${outcome.count} field(s). Review the form and select Save.`;
          } else if (outcome.status === 'applied') {
            reply = 'The form is open. No fields needed updating.';
          } else {
            reply = 'The form did not accept the draft. Open the form and try again.';
          }
          if (Array.isArray(action.missing) && action.missing.length) {
            reply += `\nSaved profile data unavailable: ${action.missing.join(', ')}.`;
          }
        } else {
          reply = 'Autofill is not available for this form in your workspace.';
        }
      }
      if (action?.type === 'group_draft' && workspace === 'faculty') {
        const supplied = Object.fromEntries(
          Object.entries(action.draft).filter(([, value]) => typeof value === 'string' && value.trim()),
        );
        const draft = { ...groupDraft.current, ...supplied };
        const missing = Object.entries(requiredGroupFields)
          .filter(([key]) => !draft[key])
          .map(([, label]) => label);

        if (missing.length) {
          groupDraft.current = draft;
          reply = DEVANAGARI.test(content)
            ? `Group बनाने के लिए ये details बताओ:\n${missing.join('\n')}`
            : `Please provide these details to create the group:\n${missing.join('\n')}`;
        } else {
          groupDraft.current = null;
          reply = 'Required details received. Opening the form and submitting it after validation.';
          navigate('/faculty/groups/new', { state: { assistantGroupDraft: draft } });
        }
      } else {
        groupDraft.current = null;
      }

      setMessages([...history, { role: 'assistant', content: reply }]);
    } catch (requestError) {
      if (controller.signal.aborted) return;
      setError(requestError.message || 'Could not send your message.');
      setMessages(history.slice(0, -1));
      setInput(content);
    } finally {
      if (!controller.signal.aborted) {
        pending.current = null;
        setBusy(false);
      }
    }
  }

  const canReadReply =
    typeof window !== 'undefined' &&
    Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance) &&
    messages.some(({ role }) => role === 'assistant');

  const subtitle = mode === 'guide'
    ? 'Built-in guide'
    : workspace === 'faculty' ? 'Faculty workspace' : 'Student workspace';

  return createPortal(
    <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3 z-[45] sm:right-5 lg:bottom-6">
      {/* The panel stays mounted so it can animate; `invisible` removes it from the tab order when closed. */}
      <section
        id="researchflow-chat-panel"
        aria-label="ResearchFlow AI"
        aria-hidden={!open}
        onKeyDown={(event) => { if (event.key === 'Escape') close(); }}
        className={`absolute bottom-[4.5rem] right-0 flex h-[min(40rem,calc(100dvh-10.5rem))] w-[min(26rem,calc(100vw-1.5rem))] origin-bottom-right flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white text-zinc-950 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.28)] transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 ${open ? 'visible translate-y-0 scale-100 opacity-100' : 'invisible translate-y-3 scale-95 opacity-0'}`}
      >
        <header className="flex shrink-0 items-center gap-3 border-b border-zinc-200 px-4 py-3.5 dark:border-zinc-800">
          <Mark size={40} />
          <div className="min-w-0 flex-1">
            <h2 className="text-[15px] font-semibold leading-5 tracking-tight">ResearchFlow AI</h2>
            <p className="flex items-center gap-1.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
              {subtitle}
            </p>
          </div>
          {messages.length > 0 && (
            <IconButton aria-label="Start new chat" title="New chat" onClick={resetChat}>
              <SquarePen size={17} />
            </IconButton>
          )}
          {canReadReply && (
            <IconButton aria-label={speaking ? 'Stop reading' : 'Read latest reply'} aria-pressed={speaking}
              title={speaking ? 'Stop reading' : 'Read latest reply'} onClick={toggleReply}>
              {speaking ? <Square size={15} /> : <Volume2 size={18} />}
            </IconButton>
          )}
          <IconButton aria-label="Close assistant" onClick={close}>
            <X size={19} />
          </IconButton>
        </header>

        <div ref={transcript} role="log" aria-label="Chat messages" aria-live="polite"
          className="min-h-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto overscroll-contain scroll-smooth px-4 py-5 motion-reduce:scroll-auto">
          {messages.length === 0 && (
            <div className="flex h-full flex-col justify-end gap-5">
              <div className="space-y-1.5">
                <h3 className="text-xl font-semibold tracking-tight">How can I help?</h3>
                <p className="max-w-[28ch] text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                  Ask about this page, or tell me where to go. Hindi and English both work.
                </p>
              </div>
              <div className="flex flex-col items-start gap-2">
                {starters.map((text) => (
                  <button key={text} type="button" onClick={() => send(text)} disabled={busy || listening}
                    className="max-w-full rounded-2xl border border-zinc-200 px-3.5 py-2.5 text-left text-sm leading-5 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-50 dark:border-zinc-800 dark:hover:border-zinc-700 dark:hover:bg-zinc-900 dark:focus-visible:outline-white">
                    {text}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map(({ role, content }, index) => (
            <div key={index} className={`flex min-w-0 ${role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <p aria-label={role === 'user' ? 'You' : 'Assistant'}
                className={`min-w-0 max-w-[88%] whitespace-pre-wrap [overflow-wrap:anywhere] px-3.5 py-2.5 text-sm leading-6 ${role === 'user'
                  ? 'rounded-2xl rounded-br-md bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'rounded-2xl rounded-bl-md bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100'}`}>
                {content}
              </p>
            </div>
          ))}

          {busy && (
            <div role="status" className="flex">
              <span className="sr-only">Thinking…</span>
              <span aria-hidden="true" className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-zinc-100 px-4 py-3.5 dark:bg-zinc-900">
                {[0, 150, 300].map((delay) => (
                  <span key={delay} style={{ animationDelay: `${delay}ms` }}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 motion-reduce:animate-none dark:bg-zinc-500" />
                ))}
              </span>
            </div>
          )}
        </div>

        {deleteTarget && (
          <div className="mx-4 mb-3 rounded-2xl border border-red-200 p-3 text-sm dark:border-red-900">
            <p>Delete “{deleteTarget.title}” permanently?</p>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={confirmProjectDelete} disabled={deletingProject}
                className="rounded-lg bg-red-700 px-3 py-2 text-white disabled:opacity-50">
                {deletingProject ? 'Deleting…' : 'Delete project'}
              </button>
              <button type="button" disabled={deletingProject} onClick={() => setDeleteTarget(null)}
                className="rounded-lg border px-3 py-2">Cancel</button>
            </div>
          </div>
        )}
        <form className="shrink-0 space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800"
          onSubmit={(event) => { event.preventDefault(); send(input); }}>
          {error && <p role="alert" className="break-words text-sm text-red-600 dark:text-red-400">{error}</p>}
          {voiceError && <p role="alert" className="text-xs text-red-600 dark:text-red-400">{voiceError}</p>}
          {transcribing && <p role="status" className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Converting your voice to text…</p>}
          {listening && (
            <p role="status" className="flex items-center gap-2 text-xs font-medium text-violet-700 dark:text-violet-300">
              <span aria-hidden="true" className="h-2 w-2 animate-pulse rounded-full bg-violet-500 motion-reduce:animate-none" />
              {serverVoice || !SpeechRecognition ? 'Recording… Tap stop when finished.' : 'Listening… Tap stop when finished.'}
            </p>
          )}
          <div className="overflow-hidden rounded-2xl border border-zinc-300 bg-zinc-50 transition-colors focus-within:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:focus-within:border-zinc-500">
            <textarea ref={composer} value={input}
              onChange={(event) => setInput(event.target.value)} maxLength={2000}
              rows={1} aria-label="Your message" placeholder="Ask ResearchFlow…"
              disabled={busy} readOnly={listening || transcribing}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  send(input);
                }
              }}
              className="block max-h-[132px] min-h-[3rem] w-full resize-none whitespace-pre-wrap bg-transparent px-3.5 pt-3 text-base leading-6 outline-none placeholder:text-zinc-400 sm:text-sm dark:placeholder:text-zinc-500" />
            <div className="flex items-center gap-1.5 px-2 pb-2 pt-1">
              <button type="button" onClick={toggleDictation}
                disabled={busy || transcribing || !voiceSupported}
                aria-label={listening ? 'Stop voice input' : 'Start voice input'} aria-pressed={listening}
                title={voiceSupported ? 'Voice input' : 'Voice input is unavailable in this browser'}
                className={`grid h-9 w-9 place-items-center rounded-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-zinc-900 disabled:opacity-35 dark:focus-visible:outline-white ${listening ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300' : 'text-zinc-600 hover:bg-zinc-200 dark:text-zinc-400 dark:hover:bg-zinc-800'}`}>
                {listening ? <Square size={15} /> : <Mic size={18} />}
              </button>
              {voiceSupported && (
                <select aria-label="Voice input language" value={voiceLanguage}
                  onChange={(event) => setVoiceLanguage(event.target.value)} disabled={listening || busy || transcribing}
                  className="rounded-lg bg-transparent px-1.5 py-1 text-xs text-zinc-600 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:[color-scheme:dark] dark:focus-visible:ring-white">
                  <option value="hi-IN">Hindi</option>
                  <option value="en-IN">English</option>
                </select>
              )}
              <button type="submit" aria-label="Send message" disabled={busy || listening || transcribing || !input.trim()}
                className="ml-auto grid h-9 w-9 place-items-center rounded-xl bg-zinc-900 text-white transition-[opacity,transform] hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 active:scale-95 disabled:opacity-35 disabled:hover:scale-100 motion-reduce:transition-none dark:bg-white dark:text-zinc-900 dark:focus-visible:outline-white">
                <ArrowUp size={18} />
              </button>
            </div>
          </div>
        </form>
      </section>

      <button ref={launcher} type="button" aria-expanded={open}
        aria-controls="researchflow-chat-panel"
        aria-label={open ? 'Close ResearchFlow AI' : 'Open ResearchFlow AI'}
        onClick={() => (open ? close() : setOpen(true))}
        className="relative grid h-14 w-14 place-items-center rounded-[1.25rem] bg-zinc-900 text-white shadow-xl transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 active:scale-95 motion-reduce:transition-none dark:bg-white dark:text-zinc-950 dark:focus-visible:outline-white">
        <span className={`absolute inset-0 grid place-items-center transition-[opacity,transform] duration-200 motion-reduce:transition-none ${open ? 'rotate-90 scale-75 opacity-0' : 'rotate-0 scale-100 opacity-100'}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none"
            stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="5.5" cy="17.5" r="1.9" fill="currentColor" stroke="none" />
            <path d="M7.4 17.5h3.6a3 3 0 0 0 3-3v-1.8a3 3 0 0 1 3-3h1.2" />
            <path d="M19 4.6v3.8M17.1 6.5h3.8" className="text-violet-300 dark:text-violet-600" />
          </svg>
        </span>
        <span className={`absolute inset-0 grid place-items-center transition-[opacity,transform] duration-200 motion-reduce:transition-none ${open ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-75 opacity-0'}`}>
          <X size={24} aria-hidden="true" />
        </span>
      </button>
    </div>,
    document.body,
  );
}
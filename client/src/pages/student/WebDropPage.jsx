import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeftRight, Copy, Download, Hash, Plus, Upload } from 'lucide-react';
import { io } from 'socket.io-client';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { useWebRTC } from '../../features/webdrop/hooks/useWebRTC';
import { useFileTransfer } from '../../features/webdrop/hooks/useFileTransfer';
import { SOCKET_URL } from '../../features/webdrop/utils/constants';
import { detectDevice, detectDeviceInfo, validateFile } from '../../features/webdrop/utils/fileUtils';

const card = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-neutral-900 sm:p-6';
const muted = 'text-sm text-slate-600 dark:text-slate-400';
const button = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50';
const primary = cn(button, 'bg-indigo-600 text-white hover:bg-indigo-700');
const secondary = cn(button, 'border border-slate-200 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/10');
const offers = ['pending', 'waiting', 'offer'];
const finished = ['completed', 'success', 'done'];
const cancellable = ['queued', 'pending', 'waiting', 'offer', 'sending', 'receiving', 'transferring', 'active'];

function TransferList({ title, files, transfer, incoming = false, connected }) {
  return (
    <section className={card}>
      <h2 className="font-semibold">{title}</h2>
      {files.length ? (
        <ul className="mt-3 divide-y divide-slate-100 dark:divide-white/10">
          {files.map((file) => {
            const id = file.fileId;
            const waiting = incoming && offers.includes(file.status);
            return (
              <li key={id} className="space-y-2 py-3">
                <p className="break-all text-sm font-medium">{file.name}</p>
                <p className={cn(muted, 'capitalize')}>{file.status}</p>
                <progress aria-label={`Transfer progress for ${file.name}`} className="block h-2 w-full accent-indigo-600" value={file.progress || 0} max={100} />
                <div className="flex flex-wrap gap-2">
                  {waiting && (
                    <>
                      <button type="button" className={primary} disabled={!connected} onClick={() => transfer.acceptOffer(id)}>Accept</button>
                      <button type="button" className={secondary} disabled={!connected} onClick={() => transfer.rejectOffer(id)}>Decline</button>
                    </>
                  )}
                  {incoming && finished.includes(file.status) && (
                    <button type="button" className={secondary} onClick={() => transfer.downloadFile(id)}><Download size={16} aria-hidden="true" /> Download</button>
                  )}
                  {!waiting && cancellable.includes(file.status) && (
                    <button type="button" className={secondary} onClick={() => incoming ? transfer.cancelIncoming(id) : transfer.cancelOutgoing(id)}>Cancel</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={cn(muted, 'mt-3')}>No files yet.</p>
      )}
    </section>
  );
}

export default function WebDropPage() {
  const [socket, setSocket] = useState(null);
  const [online, setOnline] = useState(false);
  const [code, setCode] = useState('');
  const [room, setRoom] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const transferRef = useRef(null);
  const joinSent = useRef(null);
  const alive = useRef(false);

  const onIncomingData = useCallback((event) => transferRef.current?.handleIncomingData(event), []);
  const webrtc = useWebRTC({ socket, roomCode: room?.code, role: room?.role, onIncomingData });
  const transfer = useFileTransfer({ getDataChannel: webrtc.getDataChannel, dataChannelOpen: webrtc.dataChannelOpen });
  transferRef.current = transfer;

  useEffect(() => {
    alive.current = true;
    const connection = io(SOCKET_URL, { withCredentials: true, timeout: 10000, autoConnect: false });
    const clearRoom = (message) => {
      transferRef.current?.clearAll();
      setRoom(null);
      setBusy(false);
      setError(message);
    };

    connection.on('connect', () => { setOnline(true); setError(''); });
    connection.on('connect_error', () => setError('Unable to connect to the WebDrop server.'));
    connection.on('disconnect', () => {
      setOnline(false);
      clearRoom('Connection lost. Create or join a room after reconnecting.');
    });
    connection.on('room-expired', () => clearRoom('Room expired. Create or join another room.'));
    connection.on('room-ended', () => clearRoom('The host ended this room.'));
    connection.on('kicked', () => clearRoom('You were removed from this room.'));
    connection.on('user-left', () => transferRef.current?.markPeerDisconnected?.());

    setSocket(connection);
    connection.connect();
    return () => {
      alive.current = false;
      connection.removeAllListeners();
      connection.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!room?.joining || !socket?.connected || joinSent.current === room) return;
    joinSent.current = room;

    socket.timeout(12000).emit('join-room', {
      roomCode: room.code,
      deviceName: detectDevice(),
      deviceInfo: detectDeviceInfo(),
    }, (timeout, response) => {
      if (!alive.current || !socket.connected) return;
      setBusy(false);
      if (timeout || !response?.success) {
        socket.emit('leave-room', { roomCode: room.code });
        setRoom(null);
        setError(response?.message || 'Unable to join this room. Check the code and try again.');
        return;
      }
      setRoom({ code: room.code, role: 'guest' });
    });
  }, [room, socket]);

  function createRoom() {
    if (!socket?.connected || busy) return;
    setBusy(true);
    setError('');
    socket.timeout(12000).emit('create-room', {
      deviceName: detectDevice(),
      deviceInfo: detectDeviceInfo(),
    }, (timeout, response) => {
      if (!alive.current || !socket.connected) return;
      setBusy(false);
      if (timeout || !response?.success || !response?.roomCode) {
        setError(response?.message || 'Unable to create a room. Please try again.');
        return;
      }
      setRoom({ code: response.roomCode, role: 'host' });
      if (response.room?.users?.length > 1) toast.info('A device is waiting in this room.');
    });
  }

  function joinRoom(event) {
    event.preventDefault();
    if (!socket?.connected || busy || code.length !== 5) return;
    setBusy(true);
    setError('');
    setRoom({ code, role: 'guest', joining: true });
  }

  function leaveRoom() {
    socket?.emit('leave-room', { roomCode: room.code });
    webrtc.resetPeer();
    transfer.clearAll();
    setRoom(null);
    setError('');
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(room.code);
      toast.success('Room code copied');
    } catch {
      toast.error('Select and copy the room code manually.');
    }
  }

  function pickFiles(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    const valid = files.filter((file) => {
      const problem = validateFile(file);
      if (problem) toast.error(`${file.name}: ${problem}`);
      return !problem;
    });
    if (valid.length) void transfer.sendFiles(valid);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 text-slate-950 dark:text-white">
      <header className={cn(card, 'flex flex-wrap items-center gap-4')}>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-200">
          <ArrowLeftRight size={23} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">WebDrop</h1>
          <p className={cn(muted, 'mt-1')}>Share files between two devices using a room code.</p>
        </div>
        <p role="status" className={cn('rounded-full px-3 py-1 text-xs font-semibold', online ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200' : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300')}>
          {online ? 'Server connected' : 'Server offline'}
        </p>
      </header>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">{error}</p>}

      {!room || room.joining ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <section className={card}>
            <h2 className="flex items-center gap-2 font-semibold"><Plus size={18} aria-hidden="true" /> Create a room</h2>
            <p className={cn(muted, 'mb-4 mt-2')}>Share the generated code with the other device.</p>
            <button type="button" className={primary} onClick={createRoom} disabled={!online || busy}>Create room</button>
          </section>
          <form className={card} onSubmit={joinRoom}>
            <h2 className="flex items-center gap-2 font-semibold"><Hash size={18} aria-hidden="true" /> Join a room</h2>
            <label htmlFor="webdrop-code" className={cn(muted, 'mb-2 mt-3 block')}>Room code</label>
            <div className="flex flex-wrap gap-2">
              <input id="webdrop-code" value={code} onChange={(event) => setCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5))} autoComplete="off" className="min-h-10 w-28 rounded-xl border border-slate-200 bg-transparent px-3 font-mono uppercase dark:border-white/15" required />
              <button type="submit" className={secondary} disabled={!online || busy || code.length !== 5}>Join room</button>
            </div>
          </form>
          {busy && <p role="status" className={muted}>Connecting to the room…</p>}
        </div>
      ) : (
        <>
          <section className={card}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold">Room <span className="font-mono tracking-widest">{room.code}</span></h2>
                <p role="status" className={cn(muted, 'mt-1')}>
                  {webrtc.dataChannelOpen ? 'Peer connected' : 'Waiting for a peer connection'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={secondary} onClick={copyCode}><Copy size={16} aria-hidden="true" /> Copy code</button>
                <button type="button" className={secondary} onClick={leaveRoom}>Leave room</button>
              </div>
            </div>
            <label className="mt-5 flex items-center gap-2 text-sm font-semibold">
              <Upload size={17} aria-hidden="true" />
              Select files
              <input type="file" multiple disabled={!webrtc.dataChannelOpen} onChange={pickFiles} className="min-w-0 text-sm file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-2 file:text-indigo-700 disabled:opacity-50 dark:file:bg-indigo-500/15 dark:file:text-indigo-200" />
            </label>
          </section>
          <div className="grid gap-4 lg:grid-cols-2">
            <TransferList title="Incoming files" files={transfer.incoming} transfer={transfer} incoming connected={webrtc.dataChannelOpen} />
            <TransferList title="Outgoing files" files={transfer.outgoing} transfer={transfer} connected={webrtc.dataChannelOpen} />
          </div>
        </>
      )}
    </div>
  );
}

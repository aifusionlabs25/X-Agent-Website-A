'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnamEvent, createClient, type AnamClient } from '@anam-ai/js-sdk';
import DailyIframe, { type DailyCall } from '@daily-co/daily-js';
import {
  ArrowLeft,
  Camera,
  CameraOff,
  Check,
  Copy,
  FileText,
  LogOut,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { StudioShowcaseAgent } from '@/lib/studio/catalog';
import { assessPublicAudioInputLabel } from '@/lib/anam/public-audio-safety';
import styles from '@/components/home/StudioEditorial.module.css';

interface TranscriptEntry {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  timestamp: string;
}

interface MicOption {
  deviceId: string;
  label: string;
  isLoopback: boolean;
}

type SessionState = 'standby' | 'connecting' | 'live' | 'ended';

interface StudioSessionResponse {
  transport: 'stream' | 'room';
  token?: string;
  roomId?: string;
  roomUrl?: string;
  roomToken?: string;
  agentName?: string;
  maxDurationSeconds?: number;
  capabilities?: { vision?: boolean };
  error?: string;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function XAgentSessionShell({ agent }: { agent: StudioShowcaseAgent }) {
  const [sessionState, setSessionState] = useState<SessionState>('standby');
  const [statusLabel, setStatusLabel] = useState<'Ready' | 'Connecting' | 'Listening' | 'Speaking' | 'Ended'>('Ready');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [micMenuOpen, setMicMenuOpen] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [maxSeconds, setMaxSeconds] = useState<number | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [composerText, setComposerText] = useState('');
  const [copiedNotes, setCopiedNotes] = useState(false);
  const [mics, setMics] = useState<MicOption[]>([]);
  const [selectedMicId, setSelectedMicId] = useState<string>('');
  const [micLoopbackWarning, setMicLoopbackWarning] = useState<string | null>(null);
  const [videoAspect, setVideoAspect] = useState<number | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const localPreviewRef = useRef<HTMLVideoElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const streamClientRef = useRef<AnamClient | null>(null);
  const roomCallRef = useRef<DailyCall | null>(null);
  const activeRoomIdRef = useRef<string>('');
  const localMicStreamRef = useRef<MediaStream | null>(null);
  const pendingPromptRef = useRef<string>('');
  const closingRef = useRef(false);
  const deadlineTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);
  const completedStreamIdsRef = useRef<Set<string>>(new Set());

  const videoElementId = useMemo(() => `xagent-stage-video-${agent.slug}`, [agent.slug]);

  const appendTurn = useCallback((role: TranscriptEntry['role'], content: string, id?: string) => {
    const clean = content.trim();
    if (!clean) return;
    setTranscript((prev) => {
      const entryId = id || `${role}-${Date.now()}-${prev.length}`;
      const existingIdx = prev.findIndex((item) => item.id === entryId);
      if (existingIdx >= 0) {
        if (prev[existingIdx].content === clean) return prev;
        const next = [...prev];
        next[existingIdx] = { ...next[existingIdx], content: clean };
        return next;
      }
      const last = prev.at(-1);
      if (last && last.role === role && last.content === clean) return prev;
      return [
        ...prev.slice(-79),
        {
          id: entryId,
          role,
          content: clean,
          timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        },
      ];
    });
  }, []);

  const refreshAudioDevices = useCallback(async (requestPermissionIfUnlabeled = false): Promise<MicOption[]> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return [];
    try {
      let devices = await navigator.mediaDevices.enumerateDevices();
      let audioInputs = devices.filter((d) => d.kind === 'audioinput');
      const hasLabels = audioInputs.some((d) => Boolean(d.label));
      if (!hasLabels && requestPermissionIfUnlabeled && navigator.mediaDevices.getUserMedia) {
        const probe = await navigator.mediaDevices.getUserMedia({ audio: true });
        probe.getTracks().forEach((t) => t.stop());
        devices = await navigator.mediaDevices.enumerateDevices();
        audioInputs = devices.filter((d) => d.kind === 'audioinput');
      }

      const mapped: MicOption[] = audioInputs
        .filter((d) => Boolean(d.deviceId))
        .map((d, index) => {
          const label = d.label || `Microphone ${index + 1}`;
          const assessment = assessPublicAudioInputLabel(label);
          return {
            deviceId: d.deviceId,
            label,
            isLoopback: assessment.disposition === 'block',
          };
        });

      setMics(mapped);
      const preferred =
        mapped.find((m) => m.deviceId === selectedMicId && !m.isLoopback)
        ?? mapped.find((m) => !m.isLoopback && m.deviceId !== 'default' && m.deviceId !== 'communications')
        ?? mapped.find((m) => !m.isLoopback)
        ?? mapped[0];

      if (preferred) {
        setSelectedMicId(preferred.deviceId);
        setMicLoopbackWarning(
          preferred.isLoopback
            ? `Only a virtual playback device (“${preferred.label}”) was detected. Please connect or choose a physical microphone.`
            : null,
        );
      }
      return mapped;
    } catch {
      return [];
    }
  }, [selectedMicId]);

  useEffect(() => {
    void refreshAudioDevices(false);
    const handler = () => void refreshAudioDevices(false);
    navigator.mediaDevices?.addEventListener?.('devicechange', handler);
    return () => {
      navigator.mediaDevices?.removeEventListener?.('devicechange', handler);
    };
  }, [refreshAudioDevices]);

  useEffect(() => {
    if (sessionState !== 'live') return;
    const id = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [sessionState]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const stopSession = useCallback(async (reason: 'user' | 'ended' | 'unmount' | 'error' = 'user') => {
    if (closingRef.current) return;
    closingRef.current = true;

    if (deadlineTimerRef.current) {
      clearTimeout(deadlineTimerRef.current);
      deadlineTimerRef.current = null;
    }
    if (autoEndTimerRef.current) {
      clearTimeout(autoEndTimerRef.current);
      autoEndTimerRef.current = null;
    }

    const activeStreamClient = streamClientRef.current;
    streamClientRef.current = null;
    if (activeStreamClient) {
      try {
        await activeStreamClient.stopStreaming();
      } catch {
        // Ignore cleanup errors on disconnect
      }
    }

    const activeRoomCall = roomCallRef.current;
    roomCallRef.current = null;
    if (activeRoomCall) {
      try {
        await activeRoomCall.leave();
      } catch {
        // Ignore cleanup errors
      }
      try {
        await activeRoomCall.destroy();
      } catch {
        // Ignore cleanup errors
      }
    }

    const roomId = activeRoomIdRef.current;
    activeRoomIdRef.current = '';
    if (roomId) {
      const payload = JSON.stringify({ roomId });
      if (reason === 'unmount' && typeof navigator !== 'undefined' && navigator.sendBeacon) {
        navigator.sendBeacon('/api/studio/session/end', new Blob([payload], { type: 'application/json' }));
      } else {
        void fetch('/api/studio/session/end', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => undefined);
      }
    }

    if (localMicStreamRef.current) {
      localMicStreamRef.current.getTracks().forEach((track) => track.stop());
      localMicStreamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
    if (localPreviewRef.current) {
      localPreviewRef.current.srcObject = null;
    }

    setCameraOn(false);
    setMuted(false);
    setVideoAspect(null);

    if (reason !== 'unmount') {
      setSessionState(reason === 'error' ? 'standby' : 'ended');
      setStatusLabel(reason === 'error' ? 'Ready' : 'Ended');
    }

    closingRef.current = false;
  }, []);

  useEffect(() => {
    const handleUnload = () => {
      const roomId = activeRoomIdRef.current;
      if (roomId && navigator.sendBeacon) {
        navigator.sendBeacon(
          '/api/studio/session/end',
          new Blob([JSON.stringify({ roomId })], { type: 'application/json' }),
        );
      }
    };
    window.addEventListener('pagehide', handleUnload);
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('pagehide', handleUnload);
      window.removeEventListener('beforeunload', handleUnload);
      void stopSession('unmount');
    };
  }, [stopSession]);

  const sendTextMessage = useCallback(async (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    appendTurn('user', clean);
    setStatusLabel('Listening');

    if (roomCallRef.current && activeRoomIdRef.current) {
      roomCallRef.current.sendAppMessage(
        {
          message_type: 'conversation',
          event_type: 'conversation.respond',
          conversation_id: activeRoomIdRef.current,
          properties: { text: clean },
        },
        '*',
      );
      return;
    }

    if (streamClientRef.current) {
      try {
        await streamClientRef.current.sendUserMessage(clean);
      } catch {
        appendTurn('system', 'Your typed note could not be delivered right now.');
      }
    }
  }, [appendTurn]);

  const startSession = useCallback(async (queuedPrompt?: string, explicitMicId?: string) => {
    if (sessionState === 'connecting') return;
    if (queuedPrompt) pendingPromptRef.current = queuedPrompt;

    setErrorMessage(null);
    setMicLoopbackWarning(null);
    setSessionState('connecting');
    setStatusLabel('Connecting');
    setElapsedSeconds(0);
    setMaxSeconds(null);
    setTranscript([]);
    completedStreamIdsRef.current.clear();

    try {
      // Request microphone access upfront and validate against virtual loopback devices
      const availableMics = await refreshAudioDevices(true);
      const chosenId = explicitMicId || selectedMicId;
      const chosenDevice =
        availableMics.find((m) => m.deviceId === chosenId && !m.isLoopback)
        ?? availableMics.find((m) => !m.isLoopback && m.deviceId !== 'default' && m.deviceId !== 'communications')
        ?? availableMics.find((m) => !m.isLoopback)
        ?? null;

      let micStream: MediaStream | null = null;
      if (navigator.mediaDevices?.getUserMedia) {
        const audioConstraints: MediaTrackConstraints = chosenDevice
          ? {
              deviceId: { exact: chosenDevice.deviceId },
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            }
          : {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            };

        micStream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
        const trackLabel = micStream.getAudioTracks()[0]?.label ?? '';
        const assessment = assessPublicAudioInputLabel(trackLabel);
        if (assessment.disposition === 'block') {
          micStream.getTracks().forEach((t) => t.stop());
          setMicLoopbackWarning(assessment.message);
          setErrorMessage('Choose a physical microphone below to prevent audio feedback, then start the session.');
          setSessionState('standby');
          setStatusLabel('Ready');
          return;
        }
        if (chosenDevice) {
          setSelectedMicId(chosenDevice.deviceId);
        }
      }

      const response = await fetch('/api/studio/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: agent.slug,
          enableVision: agent.visionSupported,
        }),
      });
      const payload = (await response.json().catch(() => null)) as StudioSessionResponse | null;
      if (!response.ok || !payload) {
        micStream?.getTracks().forEach((t) => t.stop());
        throw new Error(payload?.error || 'Could not start the live studio session right now.');
      }

      if (payload.transport === 'stream') {
        if (!payload.token) {
          micStream?.getTracks().forEach((t) => t.stop());
          throw new Error('Live session credentials were unavailable.');
        }

        localMicStreamRef.current = micStream;
        const client = createClient(payload.token, {
          disableInputAudio: false,
        });
        streamClientRef.current = client;

        client.addListener(AnamEvent.MESSAGE_STREAM_EVENT_RECEIVED, (event) => {
          if (event.role === 'user' && event.content?.trim()) {
            appendTurn('user', event.content, event.id);
            setStatusLabel('Listening');
          }
          if (event.role === 'persona') {
            setStatusLabel(event.endOfSpeech ? 'Listening' : 'Speaking');
            if (event.endOfSpeech) {
              completedStreamIdsRef.current.add(event.id);
            }
          }
        });

        client.addListener(AnamEvent.MESSAGE_HISTORY_UPDATED, (messages) => {
          for (const msg of messages || []) {
            if (msg.role === 'persona' && !completedStreamIdsRef.current.has(msg.id)) continue;
            if (msg.content?.trim()) {
              appendTurn(msg.role === 'user' ? 'user' : 'agent', msg.content, msg.id);
            }
          }
        });

        client.registerToolCallHandler('factory_end_session', {
          onStart: async () => {
            if (!autoEndTimerRef.current) {
              autoEndTimerRef.current = setTimeout(() => {
                void stopSession('ended');
              }, 2200);
            }
            return JSON.stringify({ status: 'CLOSING' });
          },
        });

        client.addListener(AnamEvent.SESSION_READY, () => {
          setSessionState('live');
          setStatusLabel('Listening');
          setMuted(false);
          try {
            client.unmuteInputAudio();
          } catch {
            // Best-effort unmute
          }
          if (pendingPromptRef.current) {
            const prompt = pendingPromptRef.current;
            pendingPromptRef.current = '';
            setTimeout(() => {
              void sendTextMessage(prompt);
            }, 900);
          }
        });

        client.addListener(AnamEvent.CONNECTION_CLOSED, () => {
          if (streamClientRef.current) {
            void stopSession('ended');
          }
        });

        await client.streamToVideoElement(videoElementId, micStream ?? undefined);
        return;
      }

      // Transport: Real-time WebRTC room (supports optional camera vision)
      // Release probe stream before Daily opens the chosen input device directly
      micStream?.getTracks().forEach((t) => t.stop());

      if (!payload.roomId || !payload.roomUrl || !payload.roomToken) {
        throw new Error('Live room credentials were unavailable.');
      }

      activeRoomIdRef.current = payload.roomId;
      const limitSeconds = payload.maxDurationSeconds ?? 180;
      setMaxSeconds(limitSeconds);
      deadlineTimerRef.current = setTimeout(() => {
        appendTurn('system', 'This evaluation session reached its time limit.');
        void stopSession('ended');
      }, Math.max(30_000, (limitSeconds - 5) * 1000));

      const call = DailyIframe.createCallObject({
        startAudioOff: false,
        startVideoOff: true,
        ...(chosenDevice ? { audioSource: chosenDevice.deviceId } : {}),
      });
      roomCallRef.current = call;

      const attachTracks = () => {
        const currentCall = roomCallRef.current;
        if (!currentCall) return;
        const participants = currentCall.participants();
        for (const key of Object.keys(participants)) {
          if (key === 'local') {
            const localVid = participants.local?.tracks?.video?.persistentTrack;
            if (localPreviewRef.current) {
              if (localVid) {
                const cur = (localPreviewRef.current.srcObject as MediaStream | null)?.getVideoTracks()[0];
                if (cur !== localVid) {
                  localPreviewRef.current.srcObject = new MediaStream([localVid]);
                  void localPreviewRef.current.play().catch(() => undefined);
                }
              } else {
                localPreviewRef.current.srcObject = null;
              }
            }
            continue;
          }

          const remote = participants[key];
          const remoteVid = remote?.tracks?.video?.persistentTrack;
          const remoteAud = remote?.tracks?.audio?.persistentTrack;

          if (remoteVid && videoRef.current) {
            const cur = (videoRef.current.srcObject as MediaStream | null)?.getVideoTracks()[0];
            if (cur !== remoteVid) {
              videoRef.current.srcObject = new MediaStream([remoteVid]);
              videoRef.current.muted = true;
              void videoRef.current.play().catch(() => undefined);
            }
          }
          if (remoteAud && remoteAudioRef.current) {
            const cur = (remoteAudioRef.current.srcObject as MediaStream | null)?.getAudioTracks()[0];
            if (cur !== remoteAud) {
              remoteAudioRef.current.srcObject = new MediaStream([remoteAud]);
              void remoteAudioRef.current.play().catch(() => undefined);
            }
          }
        }
      };

      call.on('track-started', attachTracks);
      call.on('participant-updated', attachTracks);
      call.on('left-meeting', () => {
        if (roomCallRef.current) {
          void stopSession('ended');
        }
      });

      call.on('app-message', (event) => {
        const data = (event?.data ?? {}) as Record<string, unknown>;
        const eventType = String(data.event_type ?? data.event ?? '');
        const props = (data.properties ?? {}) as Record<string, unknown>;

        if (eventType === 'conversation.replica.started_speaking') {
          setStatusLabel('Speaking');
        } else if (eventType === 'conversation.replica.stopped_speaking') {
          setStatusLabel('Listening');
        } else if (eventType === 'conversation.utterance') {
          const role = props.role === 'user' ? 'user' : 'agent';
          const speech = String(props.speech ?? props.text ?? '').trim();
          if (speech) {
            const seq = String(data.seq ?? data.turn_idx ?? Date.now());
            appendTurn(role, speech, `room-${seq}-${role}`);
          }
        } else if (eventType === 'conversation.tool_call' && props.name === 'factory_end_session') {
          const callId = String(props.tool_call_id ?? '');
          if (callId && activeRoomIdRef.current) {
            call.sendAppMessage(
              {
                message_type: 'conversation',
                event_type: 'conversation.tool_result',
                conversation_id: activeRoomIdRef.current,
                properties: { tool_call_id: callId, output: JSON.stringify({ status: 'CLOSING' }) },
              },
              '*',
            );
          }
          if (!autoEndTimerRef.current) {
            autoEndTimerRef.current = setTimeout(() => {
              void stopSession('ended');
            }, 2200);
          }
        }
      });

      await call.join({
        url: payload.roomUrl,
        token: payload.roomToken,
        startVideoOff: true,
        startAudioOff: false,
      });

      call.setLocalAudio(true);
      call.setLocalVideo(false);
      attachTracks();
      setSessionState('live');
      setStatusLabel('Listening');
      setMuted(false);
      setCameraOn(false);

      if (pendingPromptRef.current) {
        const prompt = pendingPromptRef.current;
        pendingPromptRef.current = '';
        setTimeout(() => {
          void sendTextMessage(prompt);
        }, 1200);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to connect right now. Please try again.';
      setErrorMessage(message);
      await stopSession('error');
    }
  }, [agent.slug, agent.visionSupported, appendTurn, refreshAudioDevices, selectedMicId, sendTextMessage, sessionState, stopSession, videoElementId]);

  const handleToggleMute = useCallback(() => {
    if (sessionState !== 'live') return;
    const nextMuted = !muted;
    if (roomCallRef.current) {
      roomCallRef.current.setLocalAudio(!nextMuted);
    } else if (streamClientRef.current) {
      if (nextMuted) streamClientRef.current.muteInputAudio();
      else streamClientRef.current.unmuteInputAudio();
    }
    setMuted(nextMuted);
  }, [muted, sessionState]);

  const handleToggleCamera = useCallback(async () => {
    if (!agent.visionSupported || !roomCallRef.current || sessionState !== 'live') return;
    const nextCam = !cameraOn;
    try {
      await roomCallRef.current.setLocalVideo(nextCam);
      setCameraOn(nextCam);
      appendTurn('system', nextCam ? 'Camera sharing enabled.' : 'Camera sharing paused.');
    } catch {
      appendTurn('system', 'Camera access was not granted by the browser.');
    }
  }, [agent.visionSupported, appendTurn, cameraOn, sessionState]);

  const handleSelectMic = useCallback(async (deviceId: string) => {
    setSelectedMicId(deviceId);
    setMicMenuOpen(false);
    const chosen = mics.find((m) => m.deviceId === deviceId);
    if (chosen?.isLoopback) {
      setMicLoopbackWarning(`“${chosen.label}” is a virtual loopback device that can echo audio. Choose a physical microphone instead.`);
      return;
    }
    setMicLoopbackWarning(null);
    if (sessionState === 'live' && roomCallRef.current) {
      try {
        await roomCallRef.current.setInputDevicesAsync({ audioDeviceId: deviceId });
        appendTurn('system', `Switched microphone to ${chosen?.label ?? 'selected input'}.`);
      } catch {
        appendTurn('system', 'Could not switch microphones mid-call; restart the session to apply.');
      }
    }
  }, [appendTurn, mics, sessionState]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.code === 'Space'
        && sessionState === 'live'
        && document.activeElement?.tagName !== 'INPUT'
        && document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        handleToggleMute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleMute, sessionState]);

  const handleCopyNotes = async () => {
    const lines = [
      `AI Fusion Labs · X Agent Session Notes`,
      `Agent: ${agent.displayName} (${agent.roleTitle} — ${agent.businessName})`,
      `Date: ${new Date().toLocaleString()}`,
      '',
      ...transcript
        .filter((t) => t.role !== 'system')
        .map((t) => `${t.role === 'user' ? 'Visitor' : agent.displayName}: ${t.content}`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedNotes(true);
      setTimeout(() => setCopiedNotes(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const remainingSeconds = maxSeconds != null ? Math.max(0, maxSeconds - elapsedSeconds) : null;
  const activeMicLabel = mics.find((m) => m.deviceId === selectedMicId)?.label ?? 'Default physical mic';

  return (
    <main
      className={`${styles.root} fixed inset-0 z-[100] flex flex-col overflow-hidden bg-[#08100d] text-[#f8f4e9]`}
      data-ai-screen
      data-xagent-room={agent.slug}
    >
      {/* Hidden audio track sink for WebRTC room playback */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      {/* Top Studio Telemetry Header */}
      <header className="relative z-30 flex items-center justify-between gap-2 border-b border-white/10 bg-[#0a1410]/90 px-3 py-2.5 backdrop-blur-xl sm:gap-3 sm:px-6 sm:py-3">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Link
            href="/#agents"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white/80 transition-colors hover:border-white/35 hover:bg-white/10 hover:text-white"
            aria-label="Back to studio showcase"
          >
            <ArrowLeft size={16} />
          </Link>
          <div className="min-w-0">
            <div className={`${styles.mono} flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9be8ce]`}>
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#d55538]" />
              <span className="truncate">AI Fusion Labs / {agent.displayName}</span>
            </div>
            <p className="truncate text-xs text-white/65 sm:text-[13px]">
              {agent.roleTitle} · {agent.businessName}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className={`${styles.mono} hidden rounded-[3px] border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/70 lg:inline-flex`}>
            Independent Studio Demo
          </span>

          <div
            role="status"
            aria-live="polite"
            className={`${styles.mono} inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-white/90`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                sessionState === 'live'
                  ? statusLabel === 'Speaking'
                    ? 'bg-[#f07d5f]'
                    : `${styles.liveDot} bg-[#77ffb2]`
                  : sessionState === 'connecting'
                    ? 'animate-pulse bg-[#f59e0b]'
                    : 'bg-white/40'
              }`}
            />
            <span>{sessionState === 'live' && muted ? 'Mic muted' : statusLabel}</span>
            {sessionState === 'live' && (
              <span className="ml-1 border-l border-white/15 pl-2 text-white/65">
                {remainingSeconds != null ? `${formatClock(remainingSeconds)} left` : formatClock(elapsedSeconds)}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Cinema Stage + Optional Transcript / Notes Drawer */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Stage Canvas */}
        <div className={`relative flex min-w-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 sm:px-8 ${
          sessionState === 'live' || sessionState === 'connecting' ? 'pb-24 pt-4' : 'pb-20 pt-6'
        }`}>
          {/* Ambient radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 28%, rgba(18, 110, 100, 0.22), transparent 58%), radial-gradient(circle at 82% 85%, rgba(213, 85, 56, 0.10), transparent 48%)',
            }}
          />

          {/* Live Video Element (always mounted so SDK attaches cleanly; matches native stream aspect ratio with zero cropping) */}
          <div
            style={
              sessionState === 'live' && videoAspect
                ? {
                    width: `min(100%, 1120px, calc((100dvh - 13.5rem) * ${videoAspect.toFixed(4)}))`,
                    aspectRatio: String(videoAspect),
                  }
                : undefined
            }
            className={`relative z-10 flex items-center justify-center overflow-hidden rounded-[12px] border border-white/14 bg-[#050a08] shadow-[0_32px_90px_rgba(0,0,0,0.65)] transition-[opacity,width] duration-300 ${
              sessionState === 'connecting'
                ? 'aspect-[4/3] w-full max-w-3xl max-h-[calc(100dvh-13.5rem)] opacity-100'
                : sessionState === 'live'
                  ? videoAspect
                    ? 'max-h-[calc(100dvh-13.5rem)] opacity-100'
                    : 'aspect-[4/3] w-full max-w-4xl max-h-[calc(100dvh-13.5rem)] opacity-100'
                  : 'pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0'
            }`}
          >
            <video
              id={videoElementId}
              ref={videoRef}
              autoPlay
              playsInline
              onLoadedMetadata={(e) => {
                const v = e.currentTarget;
                if (v.videoWidth > 0 && v.videoHeight > 0) {
                  setVideoAspect(v.videoWidth / v.videoHeight);
                }
              }}
              onResize={(e) => {
                const v = e.currentTarget;
                if (v.videoWidth > 0 && v.videoHeight > 0) {
                  setVideoAspect(v.videoWidth / v.videoHeight);
                }
              }}
              className="block h-full w-full object-contain"
            />

            {sessionState === 'connecting' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#08100d]/92 backdrop-blur-md">
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-[#77ffb2]/50 shadow-[0_0_40px_rgba(18,110,100,0.45)]">
                  <Image
                    src={agent.portraitSrc}
                    alt={agent.displayName}
                    fill
                    className={`object-cover ${agent.portraitPosition}`}
                    sizes="80px"
                  />
                </div>
                <div className="text-center">
                  <p className={`${styles.display} text-2xl text-white`}>
                    Connecting to {agent.displayName}…
                  </p>
                  <p className={`${styles.mono} mt-1.5 text-[10px] uppercase tracking-[0.16em] text-[#9be8ce]`}>
                    Preparing live voice &amp; HD video stage
                  </p>
                </div>
              </div>
            )}

            {/* Local opt-in camera PiP (when vision is toggled on) */}
            {agent.visionSupported && cameraOn && sessionState === 'live' && (
              <div className="absolute bottom-4 right-4 z-20 h-28 w-40 overflow-hidden rounded-lg border border-white/25 bg-black shadow-2xl">
                <video ref={localPreviewRef} autoPlay playsInline muted className="h-full w-full scale-x-[-1] object-cover" />
                <span className={`${styles.mono} absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#77ffb2]`}>
                  Camera Live
                </span>
              </div>
            )}
          </div>

          {/* Standby Lobby (Zero-Friction Entry + Mic-Off Preview) */}
          {sessionState === 'standby' && (
            <div className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-stretch">
              {/* Left: Portrait + Direct Launch */}
              <div className="flex flex-col justify-between overflow-hidden rounded-[10px] border border-white/14 bg-[#0d1713]/92 shadow-[0_28px_70px_rgba(0,0,0,0.55)]">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#121e19]">
                  <Image
                    src={agent.portraitSrc}
                    alt={`${agent.displayName} — ${agent.roleTitle}`}
                    fill
                    priority
                    className={`object-cover ${agent.portraitPosition}`}
                    sizes="(max-width: 1024px) 100vw, 540px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d1713] via-[#0d1713]/25 to-transparent" />
                  <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                    <span className={`${styles.mono} rounded-[3px] border border-white/15 bg-[#08100d]/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#9be8ce] backdrop-blur-md`}>
                      {agent.verticalLabel}
                    </span>
                    {agent.visionSupported && (
                      <span className={`${styles.mono} rounded-[3px] border border-[#77ffb2]/30 bg-[#126e64]/75 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md`}>
                        Optional Camera Vision
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.16em] text-[#9be8ce]`}>
                      {agent.businessName} · {agent.roleTitle}
                    </p>
                    <h1 className={`${styles.display} mt-2 text-4xl font-semibold leading-none tracking-[-0.03em] text-white`}>
                      Meet {agent.displayName}.
                    </h1>
                    <p className="mt-3 text-sm leading-6 text-white/75">{agent.summary}</p>
                  </div>

                  <div className="mt-5 space-y-3">
                    {errorMessage && (
                      <div className="rounded-md border border-[#d55538]/55 bg-[#d55538]/15 px-3.5 py-2.5 text-xs leading-5 text-[#ffd5cb]">
                        {errorMessage}
                      </div>
                    )}
                    {micLoopbackWarning && (
                      <div className="rounded-md border border-amber-400/40 bg-amber-500/12 px-3.5 py-2.5 text-xs leading-5 text-amber-100">
                        {micLoopbackWarning}
                      </div>
                    )}

                    {/* Inline Microphone Selector */}
                    {mics.length > 0 && (
                      <div className="flex items-center gap-2 rounded-[5px] border border-white/12 bg-white/[0.04] px-3 py-2 text-xs text-white/80">
                        <Volume2 size={14} className="shrink-0 text-[#9be8ce]" />
                        <label htmlFor="lobby-mic-select" className="sr-only">
                          Choose microphone
                        </label>
                        <select
                          id="lobby-mic-select"
                          value={selectedMicId}
                          onChange={(e) => void handleSelectMic(e.target.value)}
                          className="w-full bg-transparent text-xs font-medium text-white outline-none"
                        >
                          {mics.map((m) => (
                            <option key={m.deviceId} value={m.deviceId} className="bg-[#0d1713] text-white">
                              {m.isLoopback ? `⚠ ${m.label} (Virtual loopback)` : m.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => void startSession()}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-[4px] bg-[#126e64] px-6 text-sm font-extrabold text-white shadow-[0_14px_34px_rgba(18,110,100,0.38)] transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-[#0f8074] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#77ffb2]"
                    >
                      <Mic size={16} />
                      Start Live Voice &amp; Video Session
                    </button>

                    <p className="flex items-start gap-2 text-[11px] leading-5 text-white/50">
                      <ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#9be8ce]" />
                      <span>{agent.disclosure}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Click-to-Try Starters + Mic-Off Sample Handoff Preview */}
              <div className="flex flex-col justify-between gap-5 rounded-[10px] border border-white/12 bg-[#0d1713]/75 p-6 backdrop-blur-md">
                <div>
                  <p className={`${styles.mono} flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9be8ce]`}>
                    <Sparkles size={13} />
                    Try Asking {agent.displayName}
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-white/60">
                    Click any starter below to jump straight into a live conversation with that prompt.
                  </p>
                  <div className="mt-3.5 space-y-2.5">
                    {agent.starterPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void startSession(prompt)}
                        className="group flex w-full items-center justify-between gap-3 rounded-[6px] border border-white/12 bg-white/[0.04] px-4 py-3 text-left text-[13px] font-medium leading-snug text-white/90 transition-colors hover:border-[#77ffb2]/45 hover:bg-[#126e64]/20 hover:text-white"
                      >
                        <span>“{prompt}”</span>
                        <Send size={13} className="shrink-0 text-[#9be8ce] opacity-70 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mic-Off Sample Output Preview */}
                <div className="rounded-[8px] border border-white/12 bg-[#08100d]/85 p-4">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                    <span className={`${styles.mono} text-[9px] font-bold uppercase tracking-[0.15em] text-[#9be8ce]`}>
                      {agent.sampleHandoff.title}
                    </span>
                    <span className={`${styles.mono} rounded bg-white/8 px-2 py-0.5 text-[9px] uppercase tracking-wider text-white/65`}>
                      {agent.sampleHandoff.recipientLabel}
                    </span>
                  </div>
                  <dl className="mt-3 space-y-2 text-xs">
                    {agent.sampleHandoff.items.map((item) => (
                      <div key={item.label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-2">
                        <dt className={`${styles.mono} text-[10px] uppercase tracking-wider text-white/50`}>
                          {item.label}
                        </dt>
                        <dd className="text-white/90">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] text-white/55">
                    {agent.sampleHandoff.openQuestion}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Post-Session Calm Wrap-up */}
          {sessionState === 'ended' && (
            <div className="relative z-10 mx-auto w-full max-w-xl rounded-[10px] border border-white/14 bg-[#0d1713]/95 p-7 text-center shadow-2xl">
              <div className="mx-auto relative h-16 w-16 overflow-hidden rounded-full border border-white/20">
                <Image
                  src={agent.portraitSrc}
                  alt={agent.displayName}
                  fill
                  className={`object-cover ${agent.portraitPosition}`}
                  sizes="64px"
                />
              </div>
              <p className={`${styles.mono} mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9be8ce]`}>
                Session Complete · {formatClock(elapsedSeconds)}
              </p>
              <h2 className={`${styles.display} mt-2 text-3xl font-semibold text-white`}>
                Thanks for testing {agent.displayName}.
              </h2>
              <p className="mt-2.5 text-sm leading-6 text-white/70">
                Want to see how AI Fusion Labs can tailor a live X Agent like this around your own rules, backend integrations, and 1–2 minute inbox handoffs?
              </p>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => void startSession()}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] bg-[#126e64] px-5 text-sm font-bold text-white transition-colors hover:bg-[#0f8074]"
                >
                  <RefreshCw size={15} />
                  Start Again
                </button>
                {transcript.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleCopyNotes()}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border border-white/20 bg-white/[0.06] px-5 text-sm font-bold text-white transition-colors hover:bg-white/12"
                  >
                    {copiedNotes ? <Check size={15} className="text-[#77ffb2]" /> : <Copy size={15} />}
                    {copiedNotes ? 'Notes Copied' : 'Copy Transcript'}
                  </button>
                )}
                <Link
                  href="/#agents"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border border-white/15 bg-transparent px-5 text-sm font-bold text-white/85 transition-colors hover:border-white/35 hover:text-white"
                >
                  All X Agents
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Collapsible Transcript & Text Composer Drawer */}
        {drawerOpen && (
          <aside className="relative z-20 flex w-full max-w-sm shrink-0 flex-col border-l border-white/12 bg-[#0a1310]/96 backdrop-blur-xl max-lg:absolute max-lg:inset-y-0 max-lg:right-0">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <FileText size={15} className="text-[#9be8ce]" />
                <span className={`${styles.mono} text-[10px] font-bold uppercase tracking-[0.15em] text-white`}>
                  Live Transcript &amp; Notes
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {transcript.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleCopyNotes()}
                    className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/[0.05] px-2 py-1 text-[11px] font-semibold text-white/80 hover:bg-white/10"
                  >
                    {copiedNotes ? <Check size={12} className="text-[#77ffb2]" /> : <Copy size={12} />}
                    {copiedNotes ? 'Copied' : 'Copy'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close transcript drawer"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/65 hover:bg-white/10 hover:text-white"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {transcript.length === 0 ? (
                <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4 text-xs leading-5 text-white/60">
                  Live spoken turns and typed messages appear here in real time. You can also click a starter prompt below while connected.
                  <div className="mt-3 space-y-2">
                    {agent.starterPrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => {
                          if (sessionState === 'live') void sendTextMessage(prompt);
                          else void startSession(prompt);
                        }}
                        className="block w-full rounded border border-white/12 bg-white/[0.04] px-3 py-2 text-left text-[12px] text-white/85 hover:border-[#77ffb2]/45 hover:bg-[#126e64]/20"
                      >
                        “{prompt}”
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                transcript.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-lg px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      item.role === 'user'
                        ? 'ml-6 bg-[#126e64] text-white'
                        : item.role === 'system'
                          ? 'border border-white/10 bg-white/[0.04] text-center text-[11px] text-white/65'
                          : 'mr-4 border border-white/10 bg-white/[0.06] text-[#f3efe8]'
                    }`}
                  >
                    {item.role !== 'system' && (
                      <div className={`${styles.mono} mb-1 text-[9px] uppercase tracking-wider opacity-65`}>
                        {item.role === 'user' ? 'You' : agent.displayName} · {item.timestamp}
                      </div>
                    )}
                    <p>{item.content}</p>
                  </div>
                ))
              )}
              <div ref={transcriptEndRef} />
            </div>

            {sessionState === 'live' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const next = composerText.trim();
                  if (!next) return;
                  setComposerText('');
                  void sendTextMessage(next);
                }}
                className="flex items-center gap-2 border-t border-white/10 p-3 pb-24 lg:pb-3"
              >
                <input
                  type="text"
                  value={composerText}
                  onChange={(e) => setComposerText(e.target.value)}
                  placeholder={`Type a message to ${agent.displayName}…`}
                  className="min-w-0 flex-1 rounded-md border border-white/15 bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-white/45 focus:border-[#77ffb2]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#126e64] text-white hover:bg-[#0f8074]"
                >
                  <Send size={14} />
                </button>
              </form>
            )}
          </aside>
        )}
      </div>

      {/* Bottom Floating Studio Control Dock (Active Session — positioned cleanly above the bottom AI notice bar) */}
      {(sessionState === 'live' || sessionState === 'connecting') && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex items-center justify-center px-4 sm:bottom-5">
          <div className="pointer-events-auto relative inline-flex items-center gap-1.5 rounded-full border border-white/16 bg-[#0b1411]/88 p-1.5 text-white shadow-[0_18px_48px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:gap-2 sm:px-2.5 sm:py-2">
            {/* Mute / Unmute */}
            <button
              type="button"
              disabled={sessionState !== 'live'}
              onClick={handleToggleMute}
              aria-pressed={muted}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-colors disabled:opacity-50 sm:text-sm ${
                muted
                  ? 'border-[#d55538]/65 bg-[#d55538]/25 text-[#ffe1d8]'
                  : 'border-white/15 bg-white/[0.07] text-white hover:bg-white/[0.14]'
              }`}
            >
              {muted ? <MicOff size={16} /> : <Mic size={16} />}
              <span>{muted ? 'Unmute' : 'Mute'}</span>
            </button>

            {/* Mic Switcher Popover */}
            {mics.length > 1 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMicMenuOpen((v) => !v)}
                  title={`Microphone: ${activeMicLabel}`}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-2 text-xs font-semibold text-white/85 hover:bg-white/[0.12]"
                >
                  <Volume2 size={15} />
                  <span className="hidden sm:inline">Mic</span>
                </button>
                {micMenuOpen && (
                  <div className="absolute bottom-14 left-0 z-40 w-72 rounded-lg border border-white/15 bg-[#0c1613] p-2 shadow-2xl">
                    <p className={`${styles.mono} px-2 pb-1.5 text-[9px] font-bold uppercase tracking-wider text-[#9be8ce]`}>
                      Select Audio Input
                    </p>
                    <div className="space-y-1">
                      {mics.map((m) => (
                        <button
                          key={m.deviceId}
                          type="button"
                          onClick={() => void handleSelectMic(m.deviceId)}
                          className={`flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left text-xs ${
                            m.deviceId === selectedMicId
                              ? 'bg-[#126e64]/35 text-white'
                              : m.isLoopback
                                ? 'text-amber-300/80 hover:bg-white/5'
                                : 'text-white/80 hover:bg-white/8'
                          }`}
                        >
                          <span className="truncate">{m.label}</span>
                          {m.deviceId === selectedMicId && <Check size={13} className="shrink-0 text-[#77ffb2]" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Optional Camera Vision Toggle (Drea) */}
            {agent.visionSupported && (
              <button
                type="button"
                disabled={sessionState !== 'live'}
                onClick={() => void handleToggleCamera()}
                aria-pressed={cameraOn}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors disabled:opacity-50 sm:text-sm ${
                  cameraOn
                    ? 'border-[#77ffb2]/55 bg-[#126e64]/45 text-white'
                    : 'border-white/15 bg-white/[0.07] text-white hover:bg-white/[0.14]'
                }`}
              >
                {cameraOn ? <Camera size={16} /> : <CameraOff size={16} />}
                <span className="hidden sm:inline">{cameraOn ? 'Camera On' : 'Share Camera'}</span>
              </button>
            )}

            {/* Transcript / Notes Toggle */}
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-pressed={drawerOpen}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors sm:text-sm ${
                drawerOpen
                  ? 'border-[#77ffb2]/55 bg-[#126e64]/40 text-white'
                  : 'border-white/15 bg-white/[0.07] text-white hover:bg-white/[0.14]'
              }`}
            >
              <MessageSquare size={15} />
              <span className="hidden sm:inline">Notes</span>
            </button>

            <span aria-hidden="true" className="mx-0.5 hidden h-6 w-px bg-white/14 sm:inline-block" />

            {/* End Session */}
            <button
              type="button"
              onClick={() => void stopSession('user')}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#d55538]/55 bg-[#d55538]/20 px-4 py-2 text-xs font-extrabold text-[#ffe4dc] transition-colors hover:bg-[#d55538]/35 sm:text-sm"
            >
              {sessionState === 'live' ? <PhoneOff size={15} /> : <LogOut size={15} />}
              <span>End session</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

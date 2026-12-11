'use client';

import { FormEvent, ReactNode, useCallback, useEffect, useState } from 'react';
import { ArrowRight, Brain, CheckCircle2, KeyRound, LogOut, Mail, RotateCcw, Sparkles, UserRound, X } from 'lucide-react';

type AccessStatus = {
    required: boolean;
    authenticated: boolean;
    displayName: string | null;
    memoryConsent: boolean;
    approvedMemoryCount: number;
    recentMemoryDates: string[];
};

type AmyMemoryAccessGateProps = {
    children: ReactNode;
};

const emptyStatus: AccessStatus = {
    required: true,
    authenticated: false,
    displayName: null,
    memoryConsent: false,
    approvedMemoryCount: 0,
    recentMemoryDates: [],
};

const AMY_WRAP_UP_NOTICE_MS = 7 * 60 * 1000; // Subtle 1-minute notice before 8-minute cap

async function readJson(response: Response): Promise<Record<string, unknown>> {
    return await response.json().catch(() => ({})) as Record<string, unknown>;
}

function normalizeStatus(payload: Record<string, unknown>): AccessStatus {
    return {
        required: payload.required !== false,
        authenticated: payload.authenticated === true,
        displayName: typeof payload.displayName === 'string' ? payload.displayName : null,
        memoryConsent: payload.memoryConsent === true,
        approvedMemoryCount: Number.isInteger(payload.approvedMemoryCount)
            ? Number(payload.approvedMemoryCount)
            : 0,
        recentMemoryDates: Array.isArray(payload.recentMemoryDates)
            ? payload.recentMemoryDates.filter(item => typeof item === 'string').slice(-3)
            : [],
    };
}

export default function AmyMemoryAccessGate({ children }: AmyMemoryAccessGateProps) {
    const [status, setStatus] = useState<AccessStatus>(emptyStatus);
    const [checking, setChecking] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [inviteCode, setInviteCode] = useState('');
    const [hasUrlInvite, setHasUrlInvite] = useState(false);
    const [showInviteCodeInput, setShowInviteCodeInput] = useState(false);
    const [memoryConsent, setMemoryConsent] = useState(false);
    const [challengeId, setChallengeId] = useState<string | null>(null);
    const [verificationCode, setVerificationCode] = useState('');
    const [profileControlsOpen, setProfileControlsOpen] = useState(false);
    const [showWrapUpNotice, setShowWrapUpNotice] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    useEffect(() => {
        if (!status.authenticated) {
            setShowWrapUpNotice(false);
            return;
        }
        const timer = window.setTimeout(() => {
            setShowWrapUpNotice(true);
        }, AMY_WRAP_UP_NOTICE_MS);
        return () => window.clearTimeout(timer);
    }, [status.authenticated]);

    const checkAccess = useCallback(async () => {
        setChecking(true);
        setError(null);
        try {
            const response = await fetch('/api/anam/amy/access', {
                cache: 'no-store',
                credentials: 'same-origin',
            });
            const payload = await readJson(response);
            if (!response.ok) throw new Error(String(payload.error ?? 'Check-in is unavailable'));
            setStatus(normalizeStatus(payload));
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Check-in is unavailable');
            setStatus(emptyStatus);
        } finally {
            setChecking(false);
        }
    }, []);

    const requireFreshCheckIn = useCallback(async () => {
        setChecking(true);
        setError(null);
        try {
            if (typeof window !== 'undefined') {
                const params = new URLSearchParams(window.location.search);
                const urlInvite = params.get('invite')?.trim() ?? '';
                if (urlInvite) {
                    setInviteCode(urlInvite);
                    setHasUrlInvite(true);
                    params.delete('invite');
                    const nextQuery = params.toString();
                    const nextUrl = `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`;
                    window.history.replaceState({}, '', nextUrl);
                }
            }
            const response = await fetch('/api/anam/amy/access', {
                method: 'DELETE',
                cache: 'no-store',
                credentials: 'same-origin',
            });
            const payload = await readJson(response);
            if (!response.ok) throw new Error(String(payload.error ?? 'A fresh check-in could not be started'));
            await checkAccess();
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'A fresh check-in could not be started');
            setStatus(emptyStatus);
            setChecking(false);
        }
    }, [checkAccess]);

    useEffect(() => {
        void requireFreshCheckIn();
    }, [requireFreshCheckIn]);

    const submitAccess = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSubmitting(true);
        setError(null);
        setNotice(null);
        try {
            const response = await fetch('/api/anam/amy/access', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({
                    displayName,
                    email,
                    memoryConsent,
                    ...(inviteCode.trim() ? { accessCode: inviteCode.trim() } : {}),
                }),
            });
            const payload = await readJson(response);
            if (
                response.status === 202
                && payload.verificationRequired === true
                && typeof payload.challengeId === 'string'
            ) {
                setChallengeId(payload.challengeId);
                setVerificationCode('');
                setNotice(`We sent a 6-digit access code to ${email.trim()}.`);
                return;
            }
            if (!response.ok) throw new Error(String(payload.error ?? 'Access was not granted'));
            const nextStatus = normalizeStatus(payload);
            setStatus(nextStatus);
            setInviteCode('');
            setEmail('');
            setNotice(nextStatus.approvedMemoryCount > 0
                ? `${nextStatus.approvedMemoryCount} previous conversation ${nextStatus.approvedMemoryCount === 1 ? 'note is' : 'notes are'} ready.`
                : 'You’re all set. Amy is ready to meet you.');
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Access was not granted');
        } finally {
            setSubmitting(false);
        }
    };

    const verifyCode = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!challengeId) return;
        setSubmitting(true);
        setError(null);
        try {
            const response = await fetch('/api/anam/amy/access/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({
                    challengeId,
                    verificationCode: verificationCode.trim(),
                }),
            });
            const payload = await readJson(response);
            if (!response.ok || payload.authenticated !== true) {
                throw new Error(String(payload.error ?? 'Verification code could not be confirmed'));
            }
            const nextStatus = normalizeStatus(payload);
            setStatus(nextStatus);
            setChallengeId(null);
            setVerificationCode('');
            setEmail('');
            setNotice(nextStatus.approvedMemoryCount > 0
                ? `${nextStatus.approvedMemoryCount} previous conversation ${nextStatus.approvedMemoryCount === 1 ? 'note is' : 'notes are'} ready.`
                : 'You’re all set. Amy is ready to meet you.');
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : 'Verification code could not be confirmed');
        } finally {
            setSubmitting(false);
        }
    };

    const logout = async () => {
        await fetch('/api/anam/amy/access', {
            method: 'DELETE',
            credentials: 'same-origin',
        }).catch(() => undefined);
        setStatus(emptyStatus);
        setChallengeId(null);
        setVerificationCode('');
        setNotice(null);
        setDisplayName('');
        setProfileControlsOpen(false);
    };

    const forgetMemory = async () => {
        if (!window.confirm('Clear everything Amy remembers for this profile?')) return;
        setError(null);
        const response = await fetch('/api/anam/amy/memory', {
            method: 'DELETE',
            credentials: 'same-origin',
        });
        const payload = await readJson(response);
        if (!response.ok) {
            setError(String(payload.error ?? 'Memory could not be removed'));
            return;
        }
        setStatus(current => ({
            ...current,
            approvedMemoryCount: 0,
            recentMemoryDates: [],
        }));
        setNotice('Amy’s saved conversation highlights were cleared.');
    };

    if (checking) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-200">
                <div className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm">
                    <Brain className="h-4 w-4 animate-pulse text-indigo-300" />
                    Getting Amy ready…
                </div>
            </main>
        );
    }

    if (status.authenticated) {
        return (
            <div className="relative">
                {showWrapUpNotice && (
                    <div
                        role="status"
                        className="fixed left-1/2 top-4 z-[600] flex -translate-x-1/2 items-center gap-3 rounded-full border border-indigo-300/25 bg-zinc-950/90 px-4 py-2 text-xs text-zinc-200 shadow-2xl backdrop-blur-xl"
                    >
                        <span className="h-2 w-2 rounded-full bg-indigo-400" />
                        <span>About 1 minute left in this preview session — feel free to wrap up with Amy.</span>
                        <button
                            type="button"
                            onClick={() => setShowWrapUpNotice(false)}
                            aria-label="Dismiss session timer notice"
                            className="rounded-full p-0.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </div>
                )}
                {status.required && (
                    <>
                        <button
                            type="button"
                            onClick={() => setProfileControlsOpen(open => !open)}
                            aria-label="Open Amy profile controls"
                            aria-expanded={profileControlsOpen}
                            aria-controls="amy-profile-controls"
                            title="Profile and memory"
                            className="fixed bottom-3 left-3 z-[600] grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-black/35 text-white/55 shadow-lg backdrop-blur-md transition hover:border-white/25 hover:bg-black/60 hover:text-white"
                        >
                            <UserRound className="h-4 w-4" />
                        </button>
                        {profileControlsOpen && (
                            <aside
                                id="amy-profile-controls"
                                className="fixed bottom-14 left-3 z-[600] w-[min(20rem,calc(100vw-1.5rem))] rounded-2xl border border-white/15 bg-zinc-950/90 p-4 text-xs text-zinc-300 shadow-2xl backdrop-blur-xl"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className="font-semibold text-white">
                                            {status.displayName ? `Welcome, ${status.displayName}` : 'Welcome back'}
                                        </p>
                                        <p className="mt-1 text-zinc-400">
                                            {status.memoryConsent
                                                ? `${status.approvedMemoryCount} saved conversation highlight(s)`
                                                : 'Starting fresh for this visit'}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setProfileControlsOpen(false)}
                                        aria-label="Close profile controls"
                                        className="rounded-full p-1 text-zinc-500 transition hover:bg-white/10 hover:text-white"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                                {notice && <p className="mt-3 text-emerald-300">{notice}</p>}
                                {error && <p className="mt-3 text-rose-300">{error}</p>}
                                <div className="mt-4 flex flex-wrap gap-2">
                                    {status.memoryConsent && status.approvedMemoryCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => void forgetMemory()}
                                            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-zinc-300 transition hover:border-rose-400/40 hover:text-rose-200"
                                        >
                                            <RotateCcw className="h-3 w-3" />
                                            Clear memory
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => void logout()}
                                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-zinc-300 transition hover:border-white/25 hover:text-white"
                                    >
                                        <LogOut className="h-3 w-3" />
                                        Switch user
                                    </button>
                                </div>
                            </aside>
                        )}
                    </>
                )}
                {children}
            </div>
        );
    }

    if (challengeId) {
        return (
            <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#07080d] px-5 py-10 text-white">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.17),transparent_42%)]" />
                <div className="relative w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d0f17]/95 p-7 shadow-2xl sm:p-9">
                    <div className="mb-6">
                        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200">
                            <Mail className="h-3.5 w-3.5" />
                            Check your inbox
                        </div>
                        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Enter your access code</h1>
                        <p className="mt-2 text-sm leading-6 text-zinc-400">
                            {notice ?? `We sent a 6-digit code to ${email}. Enter it below to meet Amy.`}
                        </p>
                    </div>

                    <form onSubmit={verifyCode} className="space-y-4">
                        <label className="block text-sm text-zinc-300">
                            6-digit access code
                            <input
                                required
                                autoFocus
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                pattern="[0-9]{6}"
                                value={verificationCode}
                                onChange={event => setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-center font-mono text-2xl tracking-[0.4em] text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                                placeholder="000000"
                            />
                        </label>

                        {error && (
                            <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || verificationCode.length !== 6}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting ? 'Verifying…' : 'Verify & Meet Amy'}
                            <ArrowRight className="h-4 w-4" />
                        </button>

                        <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
                            <button
                                type="button"
                                onClick={() => {
                                    setChallengeId(null);
                                    setVerificationCode('');
                                    setError(null);
                                    setNotice(null);
                                }}
                                className="transition hover:text-white"
                            >
                                Use a different email
                            </button>
                            <span className="text-zinc-600">Code expires in 10 minutes</span>
                        </div>
                    </form>
                </div>
            </main>
        );
    }

    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#07080d] px-5 py-10 text-white">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(99,102,241,0.17),transparent_42%)]" />
            <div className="relative w-full max-w-lg overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#0d0f17]/95 shadow-2xl">
                <section className="p-7 sm:p-9">
                    <div className="mb-7">
                        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-200">
                            <Sparkles className="h-3.5 w-3.5" />
                            Private Client Preview
                        </div>
                        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Meet Amy.</h1>
                        <p className="mt-3 text-sm leading-6 text-zinc-400">
                            {hasUrlInvite
                                ? 'Your VIP invitation is active. Enter your name and email to begin.'
                                : 'Enter your name and work email and we will send a one-time access code straight to your inbox.'}
                        </p>
                    </div>

                    {hasUrlInvite && (
                        <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>VIP invitation applied — no separate access code required.</span>
                        </div>
                    )}

                    <form onSubmit={submitAccess} className="space-y-4">
                        <label className="block text-sm text-zinc-300">
                            Your name
                            <input
                                required
                                autoComplete="name"
                                value={displayName}
                                onChange={event => setDisplayName(event.target.value)}
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                                placeholder="Your first name"
                            />
                        </label>
                        <label className="block text-sm text-zinc-300">
                            Work email
                            <input
                                required
                                type="email"
                                autoComplete="email"
                                value={email}
                                onChange={event => setEmail(event.target.value)}
                                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                                placeholder="you@insight.com"
                            />
                        </label>

                        {!hasUrlInvite && showInviteCodeInput && (
                            <label className="block text-sm text-zinc-300">
                                Invitation code
                                <input
                                    type="password"
                                    autoComplete="off"
                                    value={inviteCode}
                                    onChange={event => setInviteCode(event.target.value)}
                                    className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white outline-none transition placeholder:text-zinc-600 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
                                    placeholder="Optional private invitation code"
                                />
                            </label>
                        )}

                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                            <input
                                type="checkbox"
                                checked={memoryConsent}
                                onChange={event => setMemoryConsent(event.target.checked)}
                                className="mt-1 h-4 w-4 accent-indigo-500"
                            />
                            <span>
                                <strong className="font-medium text-white">Remember this email</strong>
                                <span className="mt-1 block text-xs leading-5 text-zinc-500">
                                    Amy can find reviewed notes on your next visit. Turn this off to start fresh.
                                </span>
                            </span>
                        </label>

                        {error && (
                            <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={submitting}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting
                                ? (hasUrlInvite || inviteCode.trim() ? 'Connecting to Amy…' : 'Sending access code…')
                                : (hasUrlInvite || inviteCode.trim() ? 'Continue to Amy' : 'Send access code')}
                            <ArrowRight className="h-4 w-4" />
                        </button>

                        {!hasUrlInvite && (
                            <div className="flex items-center justify-center pt-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowInviteCodeInput(open => !open);
                                        if (showInviteCodeInput) setInviteCode('');
                                    }}
                                    className="inline-flex items-center gap-1.5 text-xs text-zinc-500 transition hover:text-zinc-300"
                                >
                                    <KeyRound className="h-3.5 w-3.5" />
                                    {showInviteCodeInput ? 'Use email code instead' : 'Have an invitation code?'}
                                </button>
                            </div>
                        )}

                        <p className="text-xs leading-5 text-zinc-500">
                            By continuing, you agree to receive Amy&apos;s session follow-up at the email above. Amy will not ask you to repeat or confirm the address during the conversation.
                        </p>
                    </form>
                </section>
            </div>
            <footer className="relative mt-5 max-w-lg text-center text-[0.7rem] leading-5 text-zinc-600">
                Amy is an AI agent. Conversations may be transcribed and reviewed. Do not share sensitive information.
            </footer>
        </main>
    );
}

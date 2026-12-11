import { createHash, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { readAmyAnamSpineConfig } from './session-spine.ts';
import {
    normalizeAmyAnamMemoryEmail,
    sanitizeAmyAnamMemoryDisplayName,
} from './user-memory.ts';

const OTP_TTL_SECONDS = 10 * 60;
const OTP_MAX_ATTEMPTS = 5;
const DEFAULT_ALLOWED_DOMAINS = ['insight.com', 'aifusionlabs.app'];
const DEFAULT_ALLOWED_EMAILS = ['aifusionlabs@gmail.com'];

type StoreOptions = {
    env?: NodeJS.ProcessEnv;
    fetchImpl?: typeof fetch;
};

type StoredAmyOtpChallenge = {
    schemaVersion: 'amy_anam_access_otp_v1';
    challengeId: string;
    displayName: string;
    email: string;
    memoryConsent: boolean;
    codeHash: string;
    attempts: number;
    expiresAt: string;
};

function envValue(source: NodeJS.ProcessEnv, name: string): string {
    return String(source[name] ?? '').trim();
}

function parseCsvList(raw: string): string[] {
    return raw
        .split(',')
        .map(item => item.trim().toLowerCase())
        .filter(Boolean);
}

export function isAmyAccessEmailAllowed(
    emailInput: string,
    env: NodeJS.ProcessEnv = process.env,
): boolean {
    const email = normalizeAmyAnamMemoryEmail(emailInput);
    const domain = email.split('@')[1] ?? '';

    const rawDomains = envValue(env, 'AMY_ANAM_ALLOWED_EMAIL_DOMAINS');
    const rawEmails = envValue(env, 'AMY_ANAM_ALLOWED_EMAILS');

    const allowedDomains = rawDomains
        ? parseCsvList(rawDomains)
        : DEFAULT_ALLOWED_DOMAINS;
    const allowedEmails = rawEmails
        ? parseCsvList(rawEmails)
        : DEFAULT_ALLOWED_EMAILS;

    if (allowedDomains.includes('*')) return true;
    if (allowedEmails.includes(email)) return true;
    return allowedDomains.includes(domain);
}

function challengeKey(challengeId: string): string {
    return `xagent:amy:anam:access:otp:v1:${challengeId}`;
}

function hashCode(challengeId: string, code: string, secret: string): string {
    return createHash('sha256')
        .update(`${secret}:amy:otp:v1:${challengeId}:${code}`)
        .digest('hex');
}

async function redisCommand(
    command: Array<string | number>,
    options: StoreOptions = {},
): Promise<unknown> {
    const spine = readAmyAnamSpineConfig(options.env ?? process.env);
    if (!spine.gatesOpen) throw new Error('Amy session store is unavailable');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3_000);
    try {
        const response = await (options.fetchImpl ?? fetch)(`${spine.redisUrl}/pipeline`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${spine.redisToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify([command]),
            cache: 'no-store',
            signal: controller.signal,
        });
        if (!response.ok) throw new Error('Redis request failed');
        const payload = await response.json() as Array<{ result?: unknown; error?: string }>;
        if (!Array.isArray(payload) || payload.length !== 1 || payload[0]?.error) {
            throw new Error('Redis command failed');
        }
        return payload[0]?.result ?? null;
    } finally {
        clearTimeout(timeout);
    }
}

export async function createAmyAnamAccessOtpChallenge(input: {
    displayName: string;
    email: string;
    memoryConsent: boolean;
}, options: StoreOptions = {}): Promise<{
    challengeId: string;
    verificationCode: string;
    expiresAt: string;
}> {
    const spine = readAmyAnamSpineConfig(options.env ?? process.env);
    const displayName = sanitizeAmyAnamMemoryDisplayName(input.displayName);
    if (!displayName) throw new Error('A valid name is required');
    const email = normalizeAmyAnamMemoryEmail(input.email);

    const challengeId = randomUUID();
    const verificationCode = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const expiresAt = new Date(Date.now() + OTP_TTL_SECONDS * 1000).toISOString();

    const record: StoredAmyOtpChallenge = {
        schemaVersion: 'amy_anam_access_otp_v1',
        challengeId,
        displayName,
        email,
        memoryConsent: input.memoryConsent,
        codeHash: hashCode(challengeId, verificationCode, spine.signingSecret),
        attempts: 0,
        expiresAt,
    };

    await redisCommand([
        'SET',
        challengeKey(challengeId),
        JSON.stringify(record),
        'EX',
        OTP_TTL_SECONDS,
    ], options);

    return { challengeId, verificationCode, expiresAt };
}

export async function cancelAmyAnamAccessOtpChallenge(
    challengeId: string,
    options: StoreOptions = {},
): Promise<void> {
    if (!challengeId) return;
    await redisCommand(['DEL', challengeKey(challengeId)], options).catch(() => undefined);
}

export async function verifyAmyAnamAccessOtpChallenge(input: {
    challengeId: string;
    verificationCode: string;
}, options: StoreOptions = {}): Promise<
    | { ok: true; displayName: string; email: string; memoryConsent: boolean }
    | { ok: false; error: string; status: number }
> {
    const challengeId = input.challengeId.trim();
    const code = input.verificationCode.replace(/\s+/g, '');
    if (!challengeId || !/^\d{6}$/.test(code)) {
        return { ok: false, error: 'Enter the 6-digit code from your email', status: 400 };
    }

    const raw = await redisCommand(['GET', challengeKey(challengeId)], options);
    if (!raw) {
        return { ok: false, error: 'This code has expired. Please request a new one.', status: 401 };
    }

    let record: StoredAmyOtpChallenge;
    try {
        record = (typeof raw === 'string' ? JSON.parse(raw) : raw) as StoredAmyOtpChallenge;
    } catch {
        return { ok: false, error: 'Verification session was invalid. Please try again.', status: 401 };
    }

    if (record.attempts >= OTP_MAX_ATTEMPTS) {
        await cancelAmyAnamAccessOtpChallenge(challengeId, options);
        return { ok: false, error: 'Too many incorrect attempts. Please request a new code.', status: 429 };
    }

    const spine = readAmyAnamSpineConfig(options.env ?? process.env);
    const expectedDigest = Buffer.from(record.codeHash, 'hex');
    const candidateDigest = Buffer.from(hashCode(challengeId, code, spine.signingSecret), 'hex');

    if (
        expectedDigest.length !== candidateDigest.length
        || !timingSafeEqual(expectedDigest, candidateDigest)
    ) {
        const nextAttempts = record.attempts + 1;
        if (nextAttempts >= OTP_MAX_ATTEMPTS) {
            await cancelAmyAnamAccessOtpChallenge(challengeId, options);
        } else {
            const remainingSeconds = Math.max(
                30,
                Math.floor((new Date(record.expiresAt).getTime() - Date.now()) / 1000),
            );
            await redisCommand([
                'SET',
                challengeKey(challengeId),
                JSON.stringify({ ...record, attempts: nextAttempts }),
                'EX',
                remainingSeconds,
            ], options).catch(() => undefined);
        }
        return { ok: false, error: 'Invalid verification code. Please check your email and try again.', status: 401 };
    }

    await cancelAmyAnamAccessOtpChallenge(challengeId, options);
    return {
        ok: true,
        displayName: record.displayName,
        email: record.email,
        memoryConsent: record.memoryConsent,
    };
}

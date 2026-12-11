import { NextResponse } from 'next/server';
import {
    AMY_ANAM_BROWSER_COOKIE,
    AmyAnamRequestError,
    amyAnamCookieOptions,
    createAmyAnamBrowserSessionWithSecret,
    isTrustedBrowserOrigin,
    readAmyAnamSpineConfig,
    readBoundedJsonObject,
    requestFingerprint,
} from '@/lib/anam/session-spine';
import { consumeAmyAnamDistributedRateLimit } from '@/lib/anam/session-spine-store';
import {
    AMY_ANAM_CONTACT_COOKIE,
    amyAnamContactCookieOptions,
    createAmyAnamContactToken,
} from '@/lib/anam/contact-token';
import {
    normalizeAmyAnamMemoryEmail,
    readAmyAnamApprovedMemoryHistory,
    readAmyAnamMemoryConfig,
    storeAmyAnamBrowserIdentity,
} from '@/lib/anam/user-memory';
import { verifyAmyAnamAccessOtpChallenge } from '@/lib/anam/amy-access-otp';

function noStoreJson(body: unknown, init?: ResponseInit) {
    const response = NextResponse.json(body, init);
    response.headers.set('Cache-Control', 'no-store');
    return response;
}

export async function POST(request: Request) {
    try {
        const config = readAmyAnamMemoryConfig();
        if (!config.gatesOpen) {
            return noStoreJson({ error: 'Amy access is temporarily unavailable' }, { status: 503 });
        }
        if (!isTrustedBrowserOrigin(request)) {
            return noStoreJson({ error: 'Request origin is not allowed' }, { status: 403 });
        }
        const rate = await consumeAmyAnamDistributedRateLimit({
            fingerprint: requestFingerprint(request, 'amy-access-verify'),
            limit: 12,
            windowSeconds: 15 * 60,
        });
        if (!rate.allowed) {
            return noStoreJson(
                { error: 'Too many verification attempts. Please try again shortly.' },
                { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } },
            );
        }

        const body = await readBoundedJsonObject(request, 2 * 1024);
        const challengeId = typeof body.challengeId === 'string' ? body.challengeId : '';
        const verificationCode = typeof body.verificationCode === 'string' ? body.verificationCode : '';

        const verified = await verifyAmyAnamAccessOtpChallenge({
            challengeId,
            verificationCode,
        });
        if (!verified.ok) {
            return noStoreJson({ error: verified.error }, { status: verified.status });
        }

        const spine = readAmyAnamSpineConfig();
        const created = createAmyAnamBrowserSessionWithSecret(spine.signingSecret);
        const identity = await storeAmyAnamBrowserIdentity({
            browserSessionId: created.session.id,
            displayName: verified.displayName,
            email: verified.email,
            memoryConsent: verified.memoryConsent,
        });
        const contactToken = createAmyAnamContactToken({
            browserSessionId: created.session.id,
            email: normalizeAmyAnamMemoryEmail(verified.email),
            displayName: identity.displayName,
            purpose: 'amy_follow_up',
            secret: spine.signingSecret,
        });
        const history = await readAmyAnamApprovedMemoryHistory(identity);

        const response = noStoreJson({
            required: true,
            authenticated: true,
            displayName: identity.displayName,
            memoryConsent: identity.memoryConsent,
            approvedMemoryCount: history.length,
            recentMemoryDates: history.slice(-3).map(record => record.approvedAt),
            rawEmailReturned: false,
            identityHashReturned: false,
            memoryContentReturned: false,
        });
        response.cookies.set(
            AMY_ANAM_BROWSER_COOKIE,
            created.token,
            amyAnamCookieOptions(),
        );
        response.cookies.set(
            AMY_ANAM_CONTACT_COOKIE,
            contactToken,
            amyAnamContactCookieOptions(),
        );
        return response;
    } catch (error) {
        if (error instanceof AmyAnamRequestError) {
            return noStoreJson({ error: error.message }, { status: error.status });
        }
        console.error('[Amy Anam Access Verify] Failed');
        return noStoreJson({ error: 'Verification could not be completed' }, { status: 500 });
    }
}

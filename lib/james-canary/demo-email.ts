import { timingSafeEqual } from 'node:crypto';
import { brief, readiness, sha } from './state.ts';
import type { Session } from './state.ts';
import { instructionLeakageSuspected, candidateInstructionLeakageSuspected } from './speech-quality.ts';
import { structuredBriefView } from './structured-brief.ts';
import { buildJamesEmailTemplates } from './email-templates.ts';
import { isAllowedAiflFromAddress } from '../email/resend-provider.ts';

export const INTERNAL_DEMO_RECIPIENT = 'aifusionlabs@gmail.com';
export const DEMO_SENDER_NAME = 'AI Fusion Labs Demo';
export const JAMES_RESEND_DEFAULT_FROM = 'AI Fusion Labs Demo <james@aifusionlabs.app>';
export const JAMES_RESEND_DEFAULT_REPLY_TO = 'james@aifusionlabs.app';
type Environment = Record<string, string | undefined>;
export type DemoAccessMode = 'one-use' | 'reusable' | 'visitor';
export type DemoGrant = { id: string; expiresAt: number; accessMode: DemoAccessMode };
export type DemoAttachment = { filename: string; content_type: 'text/plain'; content: string };
export type DemoMessage = { to: string; subject: string; text: string; html: string; attachments?: DemoAttachment[] };
export type DemoDelivery = {
    status: 'RESERVED' | 'SENT' | 'FAILED_OR_UNKNOWN'; recipient: string;
    bodyHash: string; reservedAt: string; messageId?: string;
};
export type DemoEmailState = {
    grantId: string; expiresAt: number; sender: string; replyTo: string;
    accessMode?: DemoAccessMode; accessDigest?: string;
    bundle?: 'three'; recipientMode?: 'owner' | 'caller';
    automaticOwner?: true; automaticError?: string;
    consentSource?: 'OWNER_AUTOMATIC' | 'BROWSER_APPROVAL';
    snapshotHash?: string; consentAt?: string;
    deliveries?: { internal: DemoDelivery; caller: DemoDelivery; admin?: DemoDelivery };
};
const addressPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i;
function address(value: unknown): string {
    if (typeof value !== 'string' || value.length > 254 || !addressPattern.test(value) || /[\r\n]/.test(value)) {
        throw new Error('Demo email address is invalid');
    }
    return value.toLowerCase();
}
export function readDemoEmailConfig(env: Environment = process.env) {
    if (env.JAMES_DEMO_EMAIL_ENABLED !== 'true') throw new Error('Demo email is off');
    const explicitProvider = String(env.JAMES_EMAIL_PROVIDER ?? '').trim().toLowerCase();
    const provider: 'resend' | 'agentmail' = explicitProvider === 'resend'
        ? 'resend'
        : explicitProvider === 'agentmail'
            ? 'agentmail'
            : (String(env.RESEND_API_KEY ?? '').trim().length >= 16 && !String(env.JAMES_AGENTMAIL_ADDRESS ?? '').trim())
                ? 'resend'
                : 'agentmail';
    if (explicitProvider && explicitProvider !== 'resend' && explicitProvider !== 'agentmail') {
        throw new Error('James email provider is invalid');
    }
    const bundle = env.JAMES_DEMO_EMAIL_BUNDLE ?? 'two';
    if (bundle !== 'two' && bundle !== 'three') throw new Error('James email bundle is invalid');
    const recipientMode = env.JAMES_DEMO_EMAIL_RECIPIENT_MODE;
    if (bundle === 'three' && recipientMode !== 'owner' && recipientMode !== 'caller') {
        throw new Error('Choose the approved James demo recipient mode');
    }
    if (provider === 'resend') {
        const apiKey = String(env.RESEND_API_KEY ?? '').trim();
        const sender = String(env.JAMES_RESEND_FROM_ADDRESS ?? '').trim() || JAMES_RESEND_DEFAULT_FROM;
        const replyTo = address(String(env.JAMES_DEMO_REPLY_TO ?? '').trim() || JAMES_RESEND_DEFAULT_REPLY_TO);
        const apiBaseUrl = (String(env.RESEND_API_BASE_URL ?? '').trim() || 'https://api.resend.com').replace(/\/$/, '');
        if (apiKey.length < 16) throw new Error('James Resend credentials are missing');
        if (!isAllowedAiflFromAddress(sender) || !apiBaseUrl.startsWith('https://')) {
            throw new Error('James Resend sender must use aifusionlabs.app');
        }
        return { provider, apiKey, sender, replyTo, apiBaseUrl,
            ...(bundle === 'three' ? { bundle: 'three' as const, recipientMode: recipientMode as 'owner' | 'caller' } : {}) };
    }
    const apiKey = env.JAMES_AGENTMAIL_API_KEY || env.AGENTMAIL_API_KEY || '';
    const sender = address(env.JAMES_AGENTMAIL_ADDRESS);
    const replyTo = address(env.JAMES_DEMO_REPLY_TO);
    if (apiKey.length < 16) throw new Error('James AgentMail credentials are missing');
    // Never reuse Amy's sender, endpoint overrides, or Knowles branding implicitly.
    return { provider, apiKey, sender, replyTo, apiBaseUrl: 'https://api.agentmail.to' as const,
        ...(bundle === 'three' ? { bundle: 'three' as const, recipientMode: recipientMode as 'owner' | 'caller' } : {}) };
}
export function readDemoAccessMode(env: Environment = process.env): DemoAccessMode {
    const mode = env.JAMES_DEMO_EMAIL_ACCESS_MODE ?? 'one-use';
    if (mode !== 'one-use' && mode !== 'reusable' && mode !== 'visitor') throw new Error('Demo email access mode is invalid');
    return mode;
}
export function readVisitorEmailPolicy(env: Environment = process.env) {
    if (env.JAMES_DEMO_EMAIL_ENABLED !== 'true' || readDemoAccessMode(env) !== 'visitor') throw new Error('Visitor demo email is off');
    const limit = env.JAMES_DEMO_EMAIL_DAILY_SEND_LIMIT || '';
    if (!/^[1-9]\d{0,3}$/.test(limit) || Number(limit) > 1000) throw new Error('Configure a bounded visitor email send allowance');
    return { summaryPairs: Number(limit), perRecipient: 5, windowSeconds: 24 * 60 * 60 };
}
/** Server-created capability; the signed browser cookie and encrypted session
 * remain the authorization boundary. No visitor code or API key is exposed. */
export function createVisitorDemoAuthorization(sessionId: string, now = Date.now(), env: Environment = process.env) {
    readVisitorEmailPolicy(env);
    readDemoEmailConfig(env);
    return { grantId: sha('james-demo-visitor-session:' + sessionId), expiresAt: now + 24 * 60 * 60 * 1000,
        accessMode: 'visitor' as const };
}
export async function reserveVisitorEmailAllowance(callerAddress: string, options: {
    redis: (command: (string | number)[]) => Promise<unknown>; prefix: string; env?: Environment; ownerOnly?: boolean;
}) {
    const policy = readVisitorEmailPolicy(options.env);
    const config = options.ownerOnly ? readDemoEmailConfig(options.env) : null;
    if (options.ownerOnly && (address(callerAddress) !== INTERNAL_DEMO_RECIPIENT || config?.bundle !== 'three' || config.recipientMode !== 'owner'))
        throw new Error('Owner allowance cannot authorize a different recipient');
    const recipientHash = sha(address(callerAddress));
    // Check and reserve both bounds atomically. Counters contain no intake data
    // or raw recipient address, expire after 24 hours, and fail closed on error.
    const script = "local total=tonumber(redis.call('GET',KEYS[1]) or '0'); local recipient=tonumber(redis.call('GET',KEYS[2]) or '0'); if total>=tonumber(ARGV[1]) or recipient>=tonumber(ARGV[2]) then return 0 end; local a=redis.call('INCR',KEYS[1]); local b=redis.call('INCR',KEYS[2]); if a==1 then redis.call('EXPIRE',KEYS[1],ARGV[3]) end; if b==1 then redis.call('EXPIRE',KEYS[2],ARGV[3]) end; return 1";
    const result = await options.redis(['EVAL', script, 2, options.prefix + 'demo-email-budget:total',
        options.prefix + 'demo-email-budget:recipient:' + recipientHash, policy.summaryPairs, options.ownerOnly ? policy.summaryPairs : policy.perRecipient, policy.windowSeconds]);
    if (result !== 1) throw new Error('Demo email allowance reached or unavailable; no email was attempted');
}
export function verifyDemoGrant(token: unknown, now = Date.now(), env: Environment = process.env): DemoGrant {
    if (env.JAMES_DEMO_EMAIL_ENABLED !== 'true') throw new Error('Demo email is off');
    const digest = env.JAMES_DEMO_EMAIL_ACCESS_SHA256 || '';
    const accessMode = readDemoAccessMode(env);
    if (accessMode === 'visitor') throw new Error('Visitor email uses server session authorization, not an operator code');
    if (typeof token !== 'string' || !/^[\w-]{43}$/.test(token) || !/^[a-f0-9]{64}$/.test(digest)
        || !timingSafeEqual(Buffer.from(sha(token), 'hex'), Buffer.from(digest, 'hex'))) {
        throw new Error('Demo operator authorization is invalid');
    }
    // Reusable access authenticates the operator, not a lifetime send grant.
    // Each new call receives a separate 24-hour capability and send reservation.
    if (accessMode === 'reusable') return { id: digest, expiresAt: now + 24 * 60 * 60 * 1000, accessMode };
    const expiresAt = Date.parse(env.JAMES_DEMO_EMAIL_EXPIRES_AT || '');
    if (!Number.isFinite(expiresAt) || expiresAt <= now || expiresAt - now > 24 * 60 * 60 * 1000) {
        throw new Error('Demo operator authorization expired or exceeds the 24-hour test window');
    }
    return { id: digest, expiresAt, accessMode };
}
export function bindDemoGrant(grant: DemoGrant, sessionId: string) {
    return { grantId: grant.accessMode === 'reusable' ? sha('james-demo-session:' + grant.id + ':' + sessionId) : grant.id,
        expiresAt: grant.expiresAt, accessMode: grant.accessMode,
        ...(grant.accessMode === 'reusable' ? { accessDigest: grant.id } : {}) };
}
export async function preflightDemoTransport(options: { env?: Environment; fetchImpl?: typeof fetch } = {}) {
    const config = readDemoEmailConfig(options.env);
    if (config.provider === 'resend') {
        if (!isAllowedAiflFromAddress(config.sender) || !config.sender.includes(DEMO_SENDER_NAME)) {
            throw new Error('Dedicated James Resend sender must use aifusionlabs.app with display name AI Fusion Labs Demo');
        }
        return { provider: 'resend' as const, sender: config.sender, replyTo: config.replyTo, senderName: DEMO_SENDER_NAME, internalRecipient: INTERNAL_DEMO_RECIPIENT,
            ...(config.bundle ? { bundle: config.bundle, recipientMode: config.recipientMode } : {}) };
    }
    const response = await (options.fetchImpl || fetch)(`${config.apiBaseUrl}/v0/inboxes/${encodeURIComponent(config.sender)}`, {
        headers: { Authorization: `Bearer ${config.apiKey}` }, cache: 'no-store', signal: AbortSignal.timeout(5000),
    });
    const inbox = await response.json().catch(() => null);
    if (!response.ok || address(inbox?.email || inbox?.inbox_id) !== config.sender
        || inbox?.display_name !== DEMO_SENDER_NAME) {
        throw new Error('Dedicated James inbox must exist with display name AI Fusion Labs Demo');
    }
    return { provider: 'agentmail' as const, sender: config.sender, replyTo: config.replyTo, senderName: DEMO_SENDER_NAME, internalRecipient: INTERNAL_DEMO_RECIPIENT,
        ...(config.bundle ? { bundle: config.bundle, recipientMode: config.recipientMode } : {}) };
}
export function verifiedTranscriptAttachment(session: Session): DemoAttachment {
    const turns = session.providerTranscript;
    if (!turns?.length || !session.providerRelease || sha(JSON.stringify(turns)) !== session.providerRelease.transcriptHash) {
        throw new Error('Complete verified provider transcript required for the firm attachment; start a new demo call');
    }
    if (!/^[a-z0-9-]{1,100}$/i.test(session.id)) throw new Error('Invalid transcript reference');
    const text = ['JAMES / KNOWLES LAW FIRM DEMO — FINALIZED CONVERSATION',
        'For demo purposes only. Visitor-reported information; not legal advice or a submission to a firm.',
        `Website session: ${session.id}`, `Provider session: ${session.providerId || 'Unavailable'}`,
        `Started: ${session.providerRelease.startTime || 'Unavailable'}`,
        `Ended: ${session.providerRelease.endTime}`,
        `Transcript SHA-256: ${session.providerRelease.transcriptHash}`,
        `Complete normalized provider conversation: ${turns.length} turns. No conversation turns omitted.`, '',
        ...turns.map((turn, index) => `${index + 1}. ${turn.role === 'user' ? 'Visitor' : 'James'}: ${turn.content}`), '',
    ].join('\n\n');
    if (Buffer.byteLength(text, 'utf8') > 512 * 1024) throw new Error('Transcript exceeds attachment size limit; no truncated transcript sent');
    return { filename: `james-transcript-${session.id}.txt`, content_type: 'text/plain', content: Buffer.from(text, 'utf8').toString('base64') };
}
const htmlEscape = (value: string) => value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
function message(to: string, subject: string, text: string): DemoMessage {
    if (text.length > 30_000 || subject.length > 200) throw new Error('Summary exceeds email size limit; no truncated email sent');
    return { to, subject, text, html: '<!doctype html><html><body><pre style="white-space:pre-wrap;font-family:Georgia,serif">' + htmlEscape(text) + '</pre></body></html>' };
}
export function prepareDemoMessages(session: Session, now = Date.now(), env: Environment = process.env) {
    const authorization = session.demoEmail;
    if (!authorization || authorization.expiresAt <= now || session.ownerTest || session.email) throw new Error('Active demo authorization required');
    const config = readDemoEmailConfig(env);
    if (authorization.accessMode === 'reusable' && (readDemoAccessMode(env) !== 'reusable'
        || authorization.accessDigest !== env.JAMES_DEMO_EMAIL_ACCESS_SHA256)) {
        throw new Error('Reusable demo access was revoked or changed; no send authorized');
    }
    if (authorization.accessMode === 'visitor') readVisitorEmailPolicy(env);
    if (authorization.sender !== config.sender || authorization.replyTo !== config.replyTo) throw new Error('Demo sender configuration changed; no send authorized');
    if (authorization.bundle !== config.bundle || authorization.recipientMode !== config.recipientMode) {
        throw new Error('Demo email routing changed; start a new call to authorize the current bundle');
    }
    const automatic = authorization.automaticOwner === true;
    if (automatic && (config.bundle !== 'three' || config.recipientMode !== 'owner')) throw new Error('Automatic delivery is owner-only');
    if (session.state !== 'CLOSED' || !session.providerRelease || (!automatic && !readiness(session.intake).ready)) throw new Error('Verified closed and complete notes required');
    const structured = structuredBriefView(session);
    if (authorization.accessMode === 'visitor' && !structured) throw new Error('Confirmed structured intake brief required');
    if (!automatic && structured && (structured.phase !== 'CONFIRMED' || structured.missing.length)) throw new Error('Review and confirm the complete current intake brief before preparing email');
    if (session.websiteClosing?.runtimeOwned
        ? candidateInstructionLeakageSuspected(session.turns):instructionLeakageSuspected(session.turns))
        throw new Error('Possible instruction leakage: review this conversation before emailing summaries');
    const email = session.intake.facts.find(f => f.field === 'primary_email' && f.status === 'VISITOR_CONFIRMED');
    if (!automatic && (!email || session.intake.emailCandidate || session.intake.declined.includes('primary_email'))) throw new Error('Caller email must be explicitly confirmed');
    const callerAddress = automatic ? INTERNAL_DEMO_RECIPIENT : address(email!.value);
    const sections = structured ? structured.sections.map(section => ({title:section.title,items:section.rows.map(row => ({label:row.label,text:row.value}))}))
        : brief(session.intake).filter(section => section.title !== 'HANDOFF STATUS');
    if (config.bundle === 'three') {
        const attachment = verifiedTranscriptAttachment(session);
        // Check the full source before sending its attachment, not only browser captions.
        if (candidateInstructionLeakageSuspected(session.providerTranscript!.map((turn, index) => ({
            id: String(index), role: turn.role === 'agent' ? 'persona' as const : 'user' as const, content: turn.content,
        })))) throw new Error('Possible instruction leakage in provider transcript: review before emailing');
        const templates = buildJamesEmailTemplates({ sections, sessionId: session.id, providerId: session.providerId,
            providerStartedAt: session.providerRelease!.startTime, providerEndedAt: session.providerRelease!.endTime,
            transcriptHash: session.providerRelease!.transcriptHash, snapshotHash: session.stateHash,
            transcriptFilename: attachment.filename, turnCount: session.providerTranscript!.length,
            generatedAt: session.closedAt || session.providerRelease!.verifiedAt });
        const callerRecipient = config.recipientMode === 'owner' ? INTERNAL_DEMO_RECIPIENT : callerAddress;
        const messages = { internal: { ...templates.internal, to: INTERNAL_DEMO_RECIPIENT, attachments: [attachment] } as DemoMessage,
            caller: { ...templates.caller, to: callerRecipient } as DemoMessage,
            admin: { ...templates.admin, to: INTERNAL_DEMO_RECIPIENT } as DemoMessage };
        return { ...messages, messageHash: sha(JSON.stringify(messages)),
            snapshotHash: session.stateHash, callerAddress, sender: config.sender, replyTo: config.replyTo };
    }
    const sectionText = (includeStatus: boolean) => sections.map(section => section.title + '\n' + section.items.map(item =>
        (item.label && (includeStatus || !['ANSWERED', 'DEFERRED_TO_FIRM', 'UNRESOLVED'].includes(item.label)) ? item.label.replaceAll('_', ' ') + ': ' : '') + item.text
    ).join('\n')).join('\n\n');
    const boundary = 'AI Fusion Labs demonstration only. This is not legal advice, a submission to Knowles Law Firm, or confirmation of representation, firm review, a callback, or any deadline.';
    const internal = message(INTERNAL_DEMO_RECIPIENT, 'AI Fusion Labs Demo — James intake for internal review', [
        'AI FUSION LABS DEMO — INTERNAL REVIEW SUMMARY', boundary,
        'Visitor-reported details, not independently verified facts. Unknowns and questions remain unresolved unless explicitly stated otherwise.',
        sectionText(true),
        'EVIDENCE / REVIEW\nSession: ' + session.id + '\nProvider transcript verified.\nSnapshot: ' + session.stateHash,
    ].join('\n\n'));
    const caller = message(callerAddress, 'AI Fusion Labs Demo — your conversation recap with James', [
        'Your conversation recap with James', boundary,
        'Here is the information you shared in this demo. Please reply if anything needs correcting. Questions listed below are recorded for review, not answered legal advice.',
        sectionText(false),
        'This recap does not mean a law firm has received or reviewed your information. Do not rely on this demo to take legal action or meet a deadline.',
        'AI Fusion Labs Demo',
    ].join('\n\n'));
    return { internal, caller, admin: undefined as DemoMessage | undefined, messageHash: undefined as string | undefined,
        snapshotHash: session.stateHash, callerAddress, sender: config.sender, replyTo: config.replyTo };
}
function demoMessagePayload(message: DemoMessage, replyTo: string) {
    if (message.subject.length > 200 || /[\r\n]/.test(message.subject) || message.text.length > 30_000 || message.html.length > 90_000) {
        throw new Error('Summary exceeds email size limit');
    }
    if (message.attachments && (message.attachments.length !== 1 || message.attachments.some(a =>
        !/^james-transcript-[a-z0-9-]{1,100}\.txt$/i.test(a.filename) || a.content_type !== 'text/plain'
        || !a.content || Buffer.from(a.content, 'base64').toString('base64') !== a.content
        || Buffer.byteLength(a.content, 'base64') > 512 * 1024))) throw new Error('Invalid James transcript attachment');
    const payload = JSON.stringify({ to: [address(message.to)], reply_to: [replyTo], subject: message.subject,
        text: message.text, html: message.html, track_opens: false,
        ...(message.attachments ? { attachments: message.attachments } : {}) });
    if (Buffer.byteLength(payload, 'utf8') > 1024 * 1024) throw new Error('Demo message exceeds request size limit');
    return payload;
}
export async function sendDemoMessage(message: DemoMessage, options: { env?: Environment; fetchImpl?: typeof fetch; idempotencyKey: string }) {
    const config = readDemoEmailConfig(options.env);
    if (!/^[a-z0-9-]{1,200}$/.test(options.idempotencyKey)) throw new Error('Invalid demo send identifier');
    if (config.provider === 'resend') {
        demoMessagePayload(message, config.replyTo);
        const body = JSON.stringify({
            from: config.sender,
            to: [address(message.to)],
            reply_to: config.replyTo,
            subject: message.subject,
            text: message.text,
            html: message.html,
            ...(message.attachments ? { attachments: message.attachments } : {}),
            tags: [{ name: 'agent', value: 'james' }],
        });
        const response = await (options.fetchImpl || fetch)(`${config.apiBaseUrl}/emails`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${config.apiKey}`,
                'Content-Type': 'application/json',
                'Idempotency-Key': options.idempotencyKey,
            },
            body,
            cache: 'no-store',
            signal: AbortSignal.timeout(8000),
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || typeof result?.id !== 'string' || !result.id.trim()) {
            throw new Error('No verified Resend send receipt; do not retry');
        }
        return { messageId: result.id.trim().slice(0, 200) };
    }
    const response = await (options.fetchImpl || fetch)(`${config.apiBaseUrl}/v0/inboxes/${encodeURIComponent(config.sender)}/messages/send`, {
        method: 'POST', headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': options.idempotencyKey },
        body: demoMessagePayload(message, config.replyTo),
        cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || typeof result?.message_id !== 'string' || !result.message_id.trim()) throw new Error('No verified AgentMail send receipt; do not retry');
    return { messageId: result.message_id.trim().slice(0, 200) };
}
/** All reservations are durably saved before any transport attempt. Reload,
 * failure, storage loss after acceptance, and repeated requests never retry. */
export async function sendDemoSummaries(session: Session, consent: { snapshotHash: unknown; callerAddress: unknown; approved: unknown; messageHash?: unknown }, deps: {
    save: (previous: Session, next: Session) => Promise<void>;
    stamp: (previous: Session, next: Session, event: unknown) => Session;
    send?: typeof sendDemoMessage; env?: Environment; now?: number;
    reserveAllowance?: (callerAddress: string) => Promise<void>;
}) {
    if (session.demoEmail?.deliveries) return session;
    const prepared = prepareDemoMessages(session, deps.now ?? Date.now(), deps.env);
    if (consent.approved !== true || consent.snapshotHash !== prepared.snapshotHash || consent.callerAddress !== prepared.callerAddress
        || (prepared.admin && consent.messageHash !== prepared.messageHash)) {
        throw new Error('Approve all current demo emails and the confirmed caller address before sending');
    }
    const lanes = prepared.admin ? ['internal', 'caller', 'admin'] as const : ['internal', 'caller'] as const;
    // Validate the entire bundle before consuming allowance or reserving any lane.
    for (const lane of lanes) demoMessagePayload(prepared[lane]!, prepared.replyTo);
    if (session.demoEmail?.accessMode === 'visitor') {
        if (!deps.reserveAllowance) throw new Error('Visitor email allowance is unavailable; no email was attempted');
        await deps.reserveAllowance(prepared.callerAddress);
    }
    const reservedAt = new Date(deps.now ?? Date.now()).toISOString();
    const reserved = structuredClone(session);
    reserved.intake.handoff = 'PREPARED';
    Object.assign(reserved.demoEmail!, { snapshotHash: prepared.snapshotHash, consentAt: reservedAt,
        consentSource: session.demoEmail!.automaticOwner ? 'OWNER_AUTOMATIC' : 'BROWSER_APPROVAL', deliveries: {
        internal: { status: 'RESERVED', recipient: prepared.internal.to, bodyHash: sha(prepared.admin ? JSON.stringify(prepared.internal) : prepared.internal.text), reservedAt },
        caller: { status: 'RESERVED', recipient: prepared.caller.to, bodyHash: sha(prepared.admin ? JSON.stringify(prepared.caller) : prepared.caller.text), reservedAt },
        ...(prepared.admin ? { admin: { status: 'RESERVED', recipient: prepared.admin.to, bodyHash: sha(JSON.stringify(prepared.admin)), reservedAt } } : {}),
    } });
    let current = deps.stamp(session, reserved, { action: 'demo-email-reservation', snapshotHash: prepared.snapshotHash,
        consentSource: reserved.demoEmail!.consentSource });
    await deps.save(session, current);
    for (const lane of lanes) {
        const next = structuredClone(current);
        const delivery = next.demoEmail!.deliveries![lane]!;
        try {
            const result = await (deps.send || sendDemoMessage)(prepared[lane]!, { env: deps.env, idempotencyKey: 'james-demo-' + session.demoEmail!.grantId + '-' + lane });
            if (!result.messageId) throw new Error('Missing provider receipt');
            delivery.status = 'SENT'; delivery.messageId = result.messageId;
        } catch { delivery.status = 'FAILED_OR_UNKNOWN'; }
        const stamped = deps.stamp(current, next, { action: 'demo-email-result', lane, status: delivery.status });
        // If receipt storage fails, the durable RESERVED state means unknown,
        // not permission to retry. Stop before attempting the other email.
        try { await deps.save(current, stamped); } catch { return current; }
        current = stamped;
    }
    return current;
}

/** Only a server-issued, call-bound owner capability permits automatic mail.
 * This does not confirm intake facts or authorize mail to a visitor/firm. */
export async function sendAutomaticOwnerEmails(session: Session, deps: Parameters<typeof sendDemoSummaries>[2]) {
    if (!session.demoEmail?.automaticOwner || session.demoEmail.bundle !== 'three' || session.demoEmail.recipientMode !== 'owner')
        throw new Error('Automatic owner delivery is not authorized for this call');
    if (session.demoEmail.deliveries) return session;
    const prepared = prepareDemoMessages(session, deps.now ?? Date.now(), deps.env);
    return sendDemoSummaries(session, { approved: true, snapshotHash: prepared.snapshotHash,
        callerAddress: prepared.callerAddress, messageHash: prepared.messageHash }, deps);
}

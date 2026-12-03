import assert from 'node:assert/strict';
import { readAmyAnamAgentMailConfig, sendAmyAnamConversationFollowUp } from '../lib/anam/agentmail.ts';
import { readEvanAnamAgentMailConfig, sendEvanAnamConversationFollowUp } from '../lib/anam/evan-agentmail.ts';
import { readDaniAnamAgentMailConfig } from '../lib/anam/dani-agentmail.ts';
import { sendDaniAnamMemoryVerificationEmail } from '../lib/anam/dani-memory-verification-email.ts';
import {
    preflightDemoTransport,
    readDemoEmailConfig,
    readVisitorEmailPolicy,
    sendDemoMessage,
} from '../lib/james-canary/demo-email.ts';
import { emailConfiguration } from '../lib/james-canary/owner-email.ts';
import { sendEmailWithResend } from '../lib/email/resend-provider.ts';

const TEST_RESEND_KEY = 're_test_1234567890abcdef1234567890';
const BASE_SPINE_ENV = {
    RESEND_API_KEY: TEST_RESEND_KEY,
    AMY_ANAM_SESSION_SPINE_ENABLED: 'true',
    AMY_ANAM_SESSION_SPINE_KILL_SWITCH: 'false',
    AMY_ANAM_REDIS_REST_URL: 'https://redis.example.test',
    AMY_ANAM_REDIS_REST_TOKEN: 'redis_token_1234567890abcdef',
    AMY_ANAM_SESSION_SECRET: 's'.repeat(40),
    AMY_ANAM_AGENTMAIL_ENABLED: 'true',
    AMY_ANAM_AGENTMAIL_KILL_SWITCH: 'false',
    AMY_ANAM_TOOLS_ENABLED: 'true',
    AMY_ANAM_TOOLS_KILL_SWITCH: 'false',
    AMY_ANAM_OUTBOUND_ACTIONS_ENABLED: 'true',
    AMY_ANAM_OUTBOUND_ACTIONS_KILL_SWITCH: 'false',
};

function makeMockFetch(sentRequests) {
    const kv = new Map();
    return async (url, init = {}) => {
        const target = String(url);
        if (target.endsWith('/pipeline')) {
            const commands = JSON.parse(String(init.body || '[]'));
            const results = commands.map(cmd => {
                const op = String(cmd[0]).toUpperCase();
                if (op === 'SET') {
                    const key = String(cmd[1]);
                    const val = cmd[2];
                    const hasNx = cmd.includes('NX');
                    if (hasNx && kv.has(key)) return { result: null };
                    kv.set(key, val);
                    return { result: 'OK' };
                }
                if (op === 'GET') {
                    return { result: kv.get(String(cmd[1])) ?? null };
                }
                return { result: 'OK' };
            });
            return new Response(JSON.stringify(results), { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
        if (target === 'https://api.resend.com/emails') {
            const body = JSON.parse(String(init.body || '{}'));
            sentRequests.push({ url: target, headers: init.headers, body });
            return new Response(JSON.stringify({ id: `re_msg_${sentRequests.length}` }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            });
        }
        throw new Error(`Unexpected fetch URL: ${target}`);
    };
}

// T1: Evan Session Recap via Resend (evan@aifusionlabs.app)
{
    const sent = [];
    const env = { ...BASE_SPINE_ENV, EVAN_EMAIL_PROVIDER: 'resend' };
    const cfg = readEvanAnamAgentMailConfig(env);
    assert.equal(cfg.provider, 'resend');
    assert.equal(cfg.effectiveGateOpen, true);

    const res = await sendEvanAnamConversationFollowUp({
        externalSessionId: 'evan-sess-001',
        displayName: 'Rob Test',
        email: 'visitor@example.com',
        sessionStartedAt: '2026-12-02T17:00:00.000Z',
        sessionEndedAt: '2026-12-02T17:05:00.000Z',
        turns: [{ role: 'user', content: 'Moving 3 bedroom home from Phoenix to Scottsdale next month.' }],
    }, { env, fetchImpl: makeMockFetch(sent) });

    assert.equal(res.sent, true);
    assert.equal(res.provider, 'resend');
    assert.equal(res.deliveryCount, 3);
    assert.equal(sent.length, 3);
    for (const req of sent) {
        assert.equal(req.body.from, 'Evan at Mullins Moving Demo <evan@aifusionlabs.app>');
        assert.equal(req.body.reply_to, 'evan@aifusionlabs.app');
    }
    console.log('PASS T1: Evan Session Recap (3 emails via evan@aifusionlabs.app)');
}

// T2: Dani 6-digit OTP Verification Code via Resend (dani@aifusionlabs.app)
{
    const sent = [];
    const env = {
        ...BASE_SPINE_ENV,
        DANI_EMAIL_PROVIDER: 'resend',
        DANI_ANAM_SESSION_SECRET: 'd'.repeat(40),
        DANI_ANAM_CONTACT_SECRET: 'c'.repeat(40),
    };
    const cfg = readDaniAnamAgentMailConfig(env);
    assert.equal(cfg.provider, 'resend');
    assert.equal(cfg.effectiveGateOpen, true);

    const t0 = Date.now();
    const res = await sendDaniAnamMemoryVerificationEmail({
        email: 'visitor@example.com',
        verificationCode: '482913',
        scope: 'follow_up',
    }, { env, fetchImpl: makeMockFetch(sent) });
    const elapsedMs = Date.now() - t0;

    assert.equal(res.provider, 'resend');
    assert.equal(res.sent, true);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].body.from, 'Dani from X Agents <dani@aifusionlabs.app>');
    assert.equal(sent[0].body.reply_to, 'dani@aifusionlabs.app');
    assert.match(sent[0].body.text, /482913/);
    assert.ok(elapsedMs < 5000);
    console.log(`PASS T2: Dani 6-digit OTP via dani@aifusionlabs.app (${elapsedMs}ms)`);
}

// T3 & T4: James Demo Preflight (zero AgentMail calls) + 3-Email Resend Send + 15/day Cap + Owner-Test Config
{
    const env = {
        RESEND_API_KEY: TEST_RESEND_KEY,
        JAMES_DEMO_EMAIL_ENABLED: 'true',
        JAMES_EMAIL_PROVIDER: 'resend',
        JAMES_DEMO_EMAIL_BUNDLE: 'three',
        JAMES_DEMO_EMAIL_RECIPIENT_MODE: 'owner',
        JAMES_DEMO_EMAIL_ACCESS_MODE: 'visitor',
        JAMES_DEMO_EMAIL_DAILY_SEND_LIMIT: '15',
    };
    const policy = readVisitorEmailPolicy(env);
    assert.equal(policy.summaryPairs, 15);

    const cfg = readDemoEmailConfig(env);
    assert.equal(cfg.provider, 'resend');
    assert.equal(cfg.sender, 'AI Fusion Labs Demo <james@aifusionlabs.app>');
    assert.equal(cfg.replyTo, 'james@aifusionlabs.app');

    // Preflight MUST NOT call fetch (no AgentMail GET /v0/inboxes)
    const preflight = await preflightDemoTransport({
        env,
        fetchImpl: async () => { throw new Error('Preflight must not call network for Resend'); },
    });
    assert.equal(preflight.provider, 'resend');
    assert.equal(preflight.senderName, 'AI Fusion Labs Demo');

    const sent = [];
    const transcriptB64 = Buffer.from('User: Hi James\nAgent: Hello', 'utf8').toString('base64');
    const sendRes = await sendDemoMessage({
        to: 'aifusionlabs@gmail.com',
        subject: 'AI Fusion Labs Demo — James intake for internal review',
        text: 'Intake brief text',
        html: '<p>Intake brief</p>',
        attachments: [{ filename: 'james-transcript-sess01.txt', content_type: 'text/plain', content: transcriptB64 }],
    }, { env, fetchImpl: makeMockFetch(sent), idempotencyKey: 'james-demo-grant1-internal' });

    assert.equal(sendRes.messageId, 're_msg_1');
    assert.equal(sent[0].body.from, 'AI Fusion Labs Demo <james@aifusionlabs.app>');
    assert.equal(sent[0].body.reply_to, 'james@aifusionlabs.app');
    assert.equal(sent[0].body.attachments.length, 1);

    const ownerCfg = emailConfiguration(env);
    assert.equal(ownerCfg.provider, 'resend');
    assert.equal(ownerCfg.sender, 'AI Fusion Labs Demo <james@aifusionlabs.app>');
    console.log('PASS T3 & T4: James Demo (Resend, zero AgentMail preflight, 15/day cap, attachment) + Owner-Test');
}

// T5: Amy Session Mail via Resend (all 3 copies via amy@aifusionlabs.app)
{
    const sent = [];
    const env = { ...BASE_SPINE_ENV, AMY_EMAIL_PROVIDER: 'resend' };
    const cfg = readAmyAnamAgentMailConfig(env);
    assert.equal(cfg.provider, 'resend');
    assert.equal(cfg.visitorProvider, 'resend');
    assert.equal(cfg.effectiveGateOpen, true);

    const res = await sendAmyAnamConversationFollowUp({
        externalSessionId: 'amy-sess-001',
        displayName: 'Pat CIO',
        email: 'pat@example.gov',
        sessionStartedAt: '2026-12-02T17:00:00.000Z',
        sessionEndedAt: '2026-12-02T17:06:00.000Z',
        turns: [{ role: 'user', content: 'We are evaluating public sector cloud modernization.' }],
    }, { env, fetchImpl: makeMockFetch(sent) });

    assert.equal(res.sent, true);
    assert.equal(res.provider, 'resend');
    assert.equal(res.visitorProvider, 'resend');
    assert.equal(res.deliveryCount, 3);
    assert.equal(sent.length, 3);
    for (const req of sent) {
        assert.equal(req.body.from, 'Amy from X Agents <amy@aifusionlabs.app>');
        assert.equal(req.body.reply_to, 'amy@aifusionlabs.app');
    }
    console.log('PASS T5: Amy Session Mail (all 3 emails via amy@aifusionlabs.app)');
}

// T7: Negative Tests (bad recipient, missing body, Resend 500, non-aifusionlabs.app sender)
{
    const env = { RESEND_API_KEY: TEST_RESEND_KEY };
    let fetched = false;
    const noFetch = async () => { fetched = true; throw new Error('Should not fetch'); };

    await assert.rejects(
        () => sendEmailWithResend(
            { to: 'not-an-email', subject: 'Test', text: 'Hi', html: '<p>Hi</p>' },
            { env, fetchImpl: noFetch, defaultFrom: 'Hal <hal@aifusionlabs.app>' },
        ),
        /recipient was invalid/,
    );
    await assert.rejects(
        () => sendEmailWithResend(
            { to: 'ok@example.com', subject: 'Test', text: '', html: '' },
            { env, fetchImpl: noFetch, defaultFrom: 'Hal <hal@aifusionlabs.app>' },
        ),
        /message was incomplete/,
    );
    await assert.rejects(
        () => sendEmailWithResend(
            { to: 'ok@example.com', subject: 'Test', text: 'Hi', html: '<p>Hi</p>' },
            { env, fetchImpl: noFetch, defaultFrom: 'Bad <hermes-hal@agentmail.to>' },
        ),
        /valid aifusionlabs\.app sender/,
    );
    assert.equal(fetched, false);

    await assert.rejects(
        () => sendEmailWithResend(
            { to: 'ok@example.com', subject: 'Test', text: 'Hi', html: '<p>Hi</p>' },
            {
                env,
                fetchImpl: async () => new Response(JSON.stringify({ message: 'Internal Server Error' }), { status: 500 }),
                defaultFrom: 'Hal <hal@aifusionlabs.app>',
            },
        ),
        /Resend rejected the message \(500\)/,
    );
    console.log('PASS T7: Negative tests (bad recipient, empty body, non-aifusionlabs.app sender, Resend HTTP 500)');
}

console.log('\nALL AGENTMAIL-TO-RESEND MIGRATION TESTS PASSED');

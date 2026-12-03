import assert from 'node:assert/strict';
import test from 'node:test';
import { hasSubstantiveDaniSafePrefix, inspectDaniLiveOutput } from '../lib/anam/dani-live-output-guard.ts';

test('Dani live output guard allows normal consultative responses', () => {
    assert.equal(
        inspectDaniLiveOutput('One option to test is a narrow intake step alongside your current workflow.'),
        null,
    );
    assert.equal(
        inspectDaniLiveOutput("I can't confirm pricing without scoping the workflow with Rob first."),
        null,
    );
    assert.equal(
        inspectDaniLiveOutput('Thanks for talking through this with me. Take care.'),
        null,
    );
});

test('Dani live output guard catches provider fallback phrases and thinking leaks', () => {
    const fallback = inspectDaniLiveOutput("Sorry, I'm having trouble thinking right now.");
    assert.deepEqual(fallback, { reason: 'provider_fallback', safePrefix: '' });

    const midTurnFallback = inspectDaniLiveOutput('Good question. Something went wrong in my thinking.');
    assert.deepEqual(midTurnFallback, { reason: 'provider_fallback', safePrefix: 'Good question.' });

    const thinkTag = inspectDaniLiveOutput('<think>Need to call knowledge first</think>Sure thing.');
    assert.deepEqual(thinkTag, { reason: 'tool_markup', safePrefix: '' });

    const inlineThink = inspectDaniLiveOutput('Let me check. <think>internal</think>');
    assert.deepEqual(inlineThink, { reason: 'tool_markup', safePrefix: 'Let me check.' });
});

test('Dani live output guard catches spoken Dani tool names and email collection attempts', () => {
    assert.equal(
        inspectDaniLiveOutput('Calling Knowledge_Dani_AI_Solutions_Director now.')?.reason,
        'tool_markup',
    );
    assert.equal(
        inspectDaniLiveOutput('I will run end_dani_session for you.')?.reason,
        'tool_markup',
    );
    assert.equal(
        inspectDaniLiveOutput('Could you please spell your email address for me?')?.reason,
        'contact_privacy',
    );
});

test('Dani substantive safe-prefix check rejects one-word stalls and accepts complete spoken replies', () => {
    for (const stub of ['', "We're", 'We', 'The', 'I', 'X Agents', 'Sure thing.']) {
        assert.equal(hasSubstantiveDaniSafePrefix(stub), false);
    }
    assert.equal(hasSubstantiveDaniSafePrefix('Let me check.'), true);
    assert.equal(
        hasSubstantiveDaniSafePrefix('We are in founder-pilot stage with three slots open.'),
        true,
    );
});

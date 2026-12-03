export type DaniUnsafeSpokenOutputReason = 'contact_privacy' | 'provider_fallback' | 'tool_markup';

export type DaniLiveOutputInspection = {
    reason: DaniUnsafeSpokenOutputReason;
    safePrefix: string;
};

export const DANI_SPOKEN_TOOL_NAME = /\b(?:Knowledge_Dani_AI_Solutions_Director|end_dani_session|send_dani_follow_up_email|confirm_dani_live_identity|end_call|skip_turn)\b/i;

const UNSAFE_SPOKEN_PATTERNS: Array<{
    reason: DaniUnsafeSpokenOutputReason;
    pattern: RegExp;
}> = [
    { reason: 'tool_markup', pattern: DANI_SPOKEN_TOOL_NAME },
    {
        reason: 'contact_privacy',
        pattern: /\b(?:could|can|would) you (?:please )?(?:state|say|repeat|spell|share).{0,45}\b(?:email|e-mail|address)\b/i,
    },
    {
        reason: 'contact_privacy',
        pattern: /\b(?:I heard|I have|I got|I've got|recorded).{0,120}(?:@|\bat\s+(?:gmail|outlook|hotmail|yahoo)\b|\b(?:gmail|outlook|hotmail|yahoo)\s+(?:dot|\.)\s*com\b)/i,
    },
    {
        reason: 'tool_markup',
        pattern: /^\s*</,
    },
    {
        reason: 'tool_markup',
        pattern: /<\s*\/?\s*(?:think|tool_call|function|end_dani_session|end_call)\b/i,
    },
    {
        reason: 'provider_fallback',
        pattern: /\b(?:sorry[,\s]*)?i(?:'m| am) having trouble(?: thinking(?: right now)?)?\b/i,
    },
    {
        reason: 'provider_fallback',
        pattern: /\bi (?:can't|cannot) think\b|\bsomething went wrong in my thinking\b/i,
    },
    {
        reason: 'provider_fallback',
        pattern: /\b(?:i['’]?m sorry,?\s+(?:but\s+)?)?i\s+(?:can(?:not|'t)|am not able to)\s+(?:assist|help)\s+with\s+that\s+request\b/i,
    },
    {
        reason: 'tool_markup',
        pattern: /\bend_(?:call|dani_session)\s*\{/i,
    },
];

export function hasSubstantiveDaniSafePrefix(safePrefix: string): boolean {
    const trimmed = safePrefix.trim();
    if (!trimmed) return false;
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length >= 6) return true;
    return words.length >= 3 && /[.!?]["']?$/.test(trimmed);
}

export function inspectDaniLiveOutput(value: string): DaniLiveOutputInspection | null {
    // Length-preserving normalization keeps safePrefix offsets aligned for streaming chunks.
    const normalized = value.replace(/[\u2018\u2019]/g, "'").replace(/[\u00a0\u200b\u202f]/g, ' ');
    let earliest: { reason: DaniUnsafeSpokenOutputReason; index: number } | null = null;

    for (const candidate of UNSAFE_SPOKEN_PATTERNS) {
        const match = candidate.pattern.exec(normalized);
        if (!match || (earliest && match.index >= earliest.index)) continue;
        earliest = { reason: candidate.reason, index: match.index };
    }

    if (!earliest) return null;
    return {
        reason: earliest.reason,
        safePrefix: value.slice(0, earliest.index).trimEnd(),
    };
}

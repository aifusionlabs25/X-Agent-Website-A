export type DaniWorkspaceAutoTab = 'factory' | 'notes' | 'proof';

export interface DaniTranscriptEntry {
    id: string;
    role: 'user' | 'agent';
    content: string;
    timestamp: string;
}

export interface DaniStructuredNoteItem {
    id: string;
    text: string;
    source: 'visitor' | 'dani';
}

export interface DaniStructuredBrief {
    workflow: DaniStructuredNoteItem[];
    bottlenecks: DaniStructuredNoteItem[];
    governance: DaniStructuredNoteItem[];
    nextSteps: DaniStructuredNoteItem[];
}

function summarizeSentence(text: string): string {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (cleaned.length <= 150) return cleaned;
    const firstSentence = cleaned.match(/^[^.!?]+[.!?]/);
    if (firstSentence && firstSentence[0].length <= 165) return firstSentence[0].trim();
    return `${cleaned.slice(0, 147).trimEnd()}…`;
}

function pushUnique(list: DaniStructuredNoteItem[], item: DaniStructuredNoteItem, max = 4) {
    const norm = item.text.toLowerCase();
    if (list.some((existing) => existing.text.toLowerCase() === norm)) return;
    list.push(item);
    if (list.length > max) list.shift();
}

/**
 * Deterministically extracts structured executive pad notes from live spoken turns
 * (no raw chat-bubble dump — categorized into Workflow, Bottlenecks, Governance, Next Steps).
 */
export function buildDaniStructuredBrief(turns: DaniTranscriptEntry[]): DaniStructuredBrief {
    const brief: DaniStructuredBrief = {
        workflow: [],
        bottlenecks: [],
        governance: [],
        nextSteps: [],
    };

    for (const turn of turns) {
        const text = turn.content.trim();
        if (!text || text.split(/\s+/).length < 4) continue;
        // Skip opening greeting and bare farewells
        if (turn.role === 'agent' && /^hi,\s*i'm\s+dannie\b/i.test(text)) continue;
        if (/^(?:thanks for talking|goodbye|bye|take care|sounds good|got it)\b/i.test(text) && text.length < 75) continue;

        const item: DaniStructuredNoteItem = {
            id: turn.id,
            text: summarizeSentence(text),
            source: turn.role === 'user' ? 'visitor' : 'dani',
        };

        let matched = false;
        if (/\b(?:next step|pilot|founder pilot|discovery call|pricing|cost|quote|recap|email|follow[\s-]?up|partner|48[\s-]?hour|week 2|preview)\b/i.test(text)) {
            pushUnique(brief.nextSteps, item);
            matched = true;
        }
        if (/\b(?:guardrail|fail[\s-]?closed|hallucinat|kill switch|audit|compliance|legal|hr|privacy|security|bounded|govern|takeover|wrong|correct|suppress|sms|policy)\b/i.test(text)) {
            pushUnique(brief.governance, item);
            matched = true;
        }
        if (/\b(?:problem|gap|bottleneck|weak spot|fall over|latency|bounce|convert|chatbot|after[\s-]?hours|missed|cold|handoff|stuck|frustrat|risk|issue|challenge)\b/i.test(text)) {
            pushUnique(brief.bottlenecks, item);
            matched = true;
        }
        if (/\b(?:hvac|roofing|plumbing|moving|legal|claims|contractor|website|voice agent|avatar|workflow|vertical|crm|intake|client|business|studio|x factory|build line)\b/i.test(text)) {
            pushUnique(brief.workflow, item);
            matched = true;
        }

        if (!matched && turn.role === 'user') {
            pushUnique(brief.workflow, item);
        }
    }

    return brief;
}

export type DaniWorkspaceIntent =
    | { action: 'open'; tab: DaniWorkspaceAutoTab; factoryStageIndex?: number }
    | { action: 'close' };

/**
 * Detects when a live spoken turn should automatically open, switch, or close Dani's PiP workspace.
 * Works purely on spoken transcript events — zero Anam tool changes required.
 */
export function detectDaniWorkspaceIntent(
    role: 'user' | 'agent',
    content: string,
): DaniWorkspaceIntent | null {
    const text = content.trim();
    if (!text) return null;

    // 0. Close / return to full-screen main view (highest priority when user asks to close the panel)
    if (
        role === 'user'
        && /\b(?:close\s+(?:it|that|this|the\s+(?:side\s+)?(?:panel|pad|notepad|notes?|workspace|tab|proof|x[\s-]?factory|window)|that\s+down|it\s+down)|put\s+(?:it|that)\s+away|hide\s+(?:it|that|the\s+(?:side\s+)?(?:panel|pad|notes?|workspace))|(?:go\s+)?back\s+to\s+(?:full\s*(?:screen|view)|main\s*view|just\s+you)|full\s*(?:screen|view)|main\s*view|exit\s+(?:the\s+)?(?:panel|workspace|pad|notes?))\b/i.test(text)
    ) {
        return { action: 'close' };
    }

    // 1. Explicit Live Notes / Notepad / Legal Pad / Solution Pad
    if (/\b(?:open\s+(?:your\s+|the\s+)?(?:live\s+)?(?:notes?|notepad|note\s*pad|pad)|notepad|note\s*pad|live\s+notes?|legal\s+pad|take\s+notes?|note[\s-]?taking|solution\s+pad|scratchpad|capture\s+(?:notes?|details?)|show\s+(?:me\s+)?(?:the\s+)?notes?)\b/i.test(text)) {
        return { action: 'open', tab: 'notes' };
    }

    // 2. Explicit Studio Proof / Roster Demos (Studio Proof, Proof, Evan, James, Amy, Move Planner)
    if (
        /\b(?:studio\s+proof|opening\s+studio\s+proof|go\s+to\s+(?:the\s+)?proof|show\s+(?:me\s+)?(?:the\s+)?proof)\b/i.test(text)
        || (
            role === 'user'
            && /\b(?:proof\s+tab|show\s+me\s+(?:an?\s+)?examples?|studio\s+demos?|evan|james|amy|move\s+planner|sdr\s+workbench|roster|other\s+agents?|what\s+else\s+(?:have\s+you|do\s+you)\s+built?)\b/i.test(text)
        )
    ) {
        return { action: 'open', tab: 'proof' };
    }

    // 3. Explicit X Factory / governed build line discussion
    if (/\b(?:x[\s-]?factory|seven[\s-]?stage|7[\s-]?stage|build\s+line|assembly\s+line|how\s+(?:do\s+)?you\s+build|how\s+(?:an\s+)?x[\s-]?agents?\s+(?:is|are)\s+built|multi[\s-]?engine)\b/i.test(text)) {
        let factoryStageIndex = 0;
        if (/\b(?:knowledge\s+bank|bounded\s+knowledge|fail[\s-]?closed)\b/i.test(text)) factoryStageIndex = 1;
        else if (/\b(?:guardrail|claim\s+gate|compliance|white[\s-]?label)\b/i.test(text)) factoryStageIndex = 2;
        else if (/\b(?:multi[\s-]?engine|two\s+real[\s-]?time|avatar\s+engine)\b/i.test(text)) factoryStageIndex = 3;
        else if (/\b(?:on[\s-]?screen|workbench|planner|legal\s+pad)\b/i.test(text)) factoryStageIndex = 4;
        else if (/\b(?:kill\s+switch|owner\s+approval|test\s+ready|red[\s-]?team)\b/i.test(text)) factoryStageIndex = 5;
        else if (/\b(?:email|recap|follow[\s-]?through|same[\s-]?night)\b/i.test(text)) factoryStageIndex = 6;
        return { action: 'open', tab: 'factory', factoryStageIndex };
    }

    return null;
}

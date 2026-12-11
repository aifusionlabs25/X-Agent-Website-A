# Side Note: AgentMail Deprecation & Resend Migration Plan

**Target deadline:** December 18, 2026

## Why
AgentMail is being deprecated soon. New email flows (such as Amy's 6-digit access verification OTP) are already wired to **Resend** (`RESEND_API_KEY`, `amy@aifusionlabs.app`), and Resend helpers have been added to `lib/email/amy-email-provider.ts`.

## Scope of Upcoming Migration Project
Spin up a dedicated audit & migration pass covering **all X Agents** across:
1. **Local repos** (`x-agent-website-a`, X Factories, any agent-specific repos)
2. **Anam-hosted personas & tools** (Amy, Dani, Evan, and any other active personas)
3. **Tavus-hosted agents & webhooks** (if any still reference AgentMail)

## Known AgentMail Touchpoints in `x-agent-website-a`
- `lib/email/amy-email-provider.ts` — `sendAmyEmailWithAgentMail` (Resend `sendAmyEmailWithResend` & `sendAmyEmail` already added; post-session dispatchers still default to AgentMail)
- `lib/anam/outbound-email-config.ts` & `lib/anam/agentmail.ts` — Amy post-session recap, Visual Brief, and internal admin/intake emails
- `lib/anam/dani-agentmail.ts` & `lib/anam/dani-memory-verification-email.ts` — Dani OTP verification and post-session follow-up emails
- `lib/anam/evan-agentmail.ts` — Evan post-session recap emails
- Vercel environment variables (`AMY_EMAIL_PROVIDER`, `AGENTMAIL_API_KEY`, `AMY_AGENTMAIL_ADDRESS`, etc.) → migrate to `RESEND_API_KEY` + verified `From` addresses.

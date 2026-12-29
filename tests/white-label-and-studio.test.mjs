import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { STUDIO_SHOWCASE_AGENTS } from '../lib/studio/catalog.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const readRel = (rel) => readFile(path.join(root, rel), 'utf8');

test('studio showcase exposes exactly the 6 live lifelike ported agents with local portraits and valid manifests', async () => {
  const slugs = STUDIO_SHOWCASE_AGENTS.map((a) => a.slug);
  assert.deepEqual(slugs, [
    'drea-drea',
    'jackie-drea',
    'wendy-tatum-highlands-dentistry',
    'grace-trusted-pro-connect',
    'olivia-aiowa-agents',
    'tessa-falcon-ai-solutions',
  ]);

  for (const agent of STUDIO_SHOWCASE_AGENTS) {
    assert.ok(agent.portraitSrc.startsWith('/agents/thumbnails/studio-'), `${agent.slug} must use local portrait`);
    await access(path.join(root, 'public', agent.portraitSrc));
    const manifestRaw = await readRel(`config/studio/agents/${agent.slug}.json`);
    const manifest = JSON.parse(manifestRaw);
    assert.equal(manifest.slug, agent.slug);
    assert.notEqual(manifest.active, false);
    assert.ok(agent.starterPrompts.length >= 3, `${agent.slug} needs starter prompts`);
  }
});

test('public UI, legal pages, catalog, and studio APIs contain zero mentions of Anam or Tavus', async () => {
  const publicFiles = [
    'app/page.tsx',
    'app/layout.tsx',
    'app/privacy/page.tsx',
    'app/terms/page.tsx',
    'app/studio/[slug]/page.tsx',
    'app/api/studio/session/route.ts',
    'app/api/studio/session/end/route.ts',
    'lib/studio/catalog.ts',
    'components/home/HeroBillboard.tsx',
    'components/home/RealSessionSection.tsx',
    'components/home/StudioShowcaseSection.tsx',
    'components/home/FounderPilotSection.tsx',
    'components/home/FAQSection.tsx',
    'components/home/BetaSignupSection.tsx',
    'components/layout/SiteHeader.tsx',
    'components/layout/SiteFooter.tsx',
    'components/meeting-concierge/v1/MeetingConcierge.tsx',
    'components/james/JamesCanary.tsx',
    'next.config.ts',
  ];

  for (const rel of publicFiles) {
    const content = await readRel(rel);
    const nonImportLines = content
      .split(/\r?\n/)
      .filter((line) => !/^\s*import\b/.test(line) && !/^\s*\}?\s*from\s+['"]/.test(line))
      .join('\n');
    assert.doesNotMatch(
      nonImportLines,
      /\b(?:anam|tavus)\b/i,
      `Vendor name leaked in ${rel}`,
    );
  }
});

test('archived legacy concepts and cartoon/deleted agents are excluded from the public homepage', async () => {
  const [page, showcase] = await Promise.all([
    readRel('app/page.tsx'),
    readRel('components/home/StudioShowcaseSection.tsx'),
  ]);
  for (const excluded of ['taylor', 'avery', 'ben-stryker', 'sarah-netic', 'michael', 'morgan', 'luke', 'claire']) {
    assert.doesNotMatch(page, new RegExp(excluded, 'i'));
    assert.doesNotMatch(showcase, new RegExp(excluded, 'i'));
  }
});

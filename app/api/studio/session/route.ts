import { NextResponse } from 'next/server';
import { isTrustedBrowserOrigin, readBoundedJsonObject } from '@/lib/anam/session-spine';
import { startStudioSession, StudioSessionError } from '@/lib/studio/server-registry';

function noStoreJson(body: unknown, init?: ResponseInit) {
  const response = NextResponse.json(body, init);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export async function POST(req: Request) {
  try {
    if (!isTrustedBrowserOrigin(req)) {
      return noStoreJson({ error: 'Request origin is not allowed.' }, { status: 403 });
    }

    const body = await readBoundedJsonObject(req, 2 * 1024);
    const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
    const enableVision = body.enableVision === true;

    if (!slug) {
      return noStoreJson({ error: 'A studio agent slug is required.' }, { status: 400 });
    }

    const session = await startStudioSession(slug, { enableVision });
    return noStoreJson(session, { status: 200 });
  } catch (error) {
    if (error instanceof StudioSessionError) {
      return noStoreJson({ error: error.message }, { status: error.status });
    }
    return noStoreJson(
      { error: 'Unable to start the live studio session right now. Please try again.' },
      { status: 502 },
    );
  }
}

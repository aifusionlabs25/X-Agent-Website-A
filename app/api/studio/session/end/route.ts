import { NextResponse } from 'next/server';
import { isTrustedBrowserOrigin, readBoundedJsonObject } from '@/lib/anam/session-spine';
import { endStudioRoom, StudioSessionError } from '@/lib/studio/server-registry';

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
    const roomId = typeof body.roomId === 'string' ? body.roomId.trim() : '';
    if (!roomId) {
      return noStoreJson({ error: 'Session identifier is required.' }, { status: 400 });
    }
    await endStudioRoom(roomId);
    return noStoreJson({ status: 'ENDED' }, { status: 200 });
  } catch (error) {
    if (error instanceof StudioSessionError) {
      return noStoreJson({ error: error.message }, { status: error.status });
    }
    return noStoreJson({ error: 'Session closure could not be confirmed.' }, { status: 502 });
  }
}

import { NextRequest } from 'next/server';
import { aggregateScrape } from '@/lib/scrapers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(_req: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      let aborted = false;

      async function sendHeartbeat() {
        if (aborted) return;
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ heartbeat: true })}\n\n`));
        setTimeout(sendHeartbeat, 15000);
      }

      async function poll() {
        if (aborted) return;
        try {
          const items = await aggregateScrape();
          for (const item of items) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(item)}\n\n`));
          }
        } catch (e) {
          controller.enqueue(encoder.encode(`event: error\n` + `data: ${JSON.stringify({ message: 'scrape_failed' })}\n\n`));
        } finally {
          setTimeout(poll, 60_000);
        }
      }

      sendHeartbeat();
      poll();

      return () => {
        aborted = true;
      };
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    }
  });
}

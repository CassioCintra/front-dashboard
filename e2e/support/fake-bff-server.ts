import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import { getResponse } from 'msw';
import { fakeBff, handlers } from '../../test/support/fake-bff';
import { DASHBOARD_URL, FAKE_BFF_URL } from './ports';

const READS = ['GET', 'HEAD'];

export async function startFakeBff(): Promise<() => Promise<void>> {
  const server = createServer((incoming, outgoing) => {
    answer(incoming, outgoing).catch((error: unknown) => {
      console.error(error);
      outgoing.writeHead(500).end();
    });
  });
  const { port, hostname } = new URL(FAKE_BFF_URL);
  await new Promise<void>((resolve) =>
    server.listen(Number(port), hostname, resolve),
  );
  return () => new Promise((resolve) => server.close(() => resolve()));
}

async function answer(incoming: IncomingMessage, outgoing: ServerResponse) {
  const request = await toRequest(incoming);
  const path = new URL(request.url).pathname;
  if (path.startsWith('/__fake/')) return control(path, request, outgoing);
  if (
    !READS.includes(request.method) &&
    request.headers.get('Origin') !== DASHBOARD_URL
  ) {
    return outgoing.writeHead(403).end();
  }
  const response = await getResponse(handlers, request);
  if (!response) {
    console.error(`Fake BFF has no answer for ${request.method} ${path}`);
    return outgoing.writeHead(501).end();
  }
  outgoing.writeHead(response.status, Object.fromEntries(response.headers));
  outgoing.end(Buffer.from(await response.arrayBuffer()));
}

async function control(
  path: string,
  request: Request,
  outgoing: ServerResponse,
) {
  if (path === '/__fake/reset') fakeBff.reset();
  else if (path === '/__fake/session/expire') fakeBff.expireSession();
  else if (path === '/__fake/invite')
    fakeBff.receiveInvite(await request.json());
  else if (path === '/__fake/state' && request.method === 'POST') {
    fakeBff.seed(await request.json());
  }
  outgoing.writeHead(200, { 'Content-Type': 'application/json' });
  outgoing.end(JSON.stringify(fakeBff.state()));
}

async function toRequest(incoming: IncomingMessage): Promise<Request> {
  const chunks: Buffer[] = [];
  for await (const chunk of incoming) chunks.push(chunk as Buffer);
  const headers = new Headers();
  for (const [name, value] of Object.entries(incoming.headers)) {
    for (const item of [value ?? []].flat()) headers.append(name, item);
  }
  const method = incoming.method ?? 'GET';
  return new Request(new URL(incoming.url ?? '/', FAKE_BFF_URL), {
    method,
    headers,
    body: READS.includes(method) ? undefined : Buffer.concat(chunks),
  });
}

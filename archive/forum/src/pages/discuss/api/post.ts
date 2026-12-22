import type { APIRoute } from 'astro';
import { clientIp, forumDeps, forumState, isAdmin, sameOrigin } from '../../../lib/forum/env';
import { json, readJson } from '../../../lib/forum/http';
import { createPost } from '../../../lib/forum/service';

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!sameOrigin(request)) return json({ error: 'Bad origin.' }, 403);
  if (forumState(request) === 'closed') return json({ error: 'The forum is not open yet.' }, 403);
  const deps = forumDeps();
  if (!deps) return json({ error: 'The forum is not configured.' }, 503);
  const body = await readJson(request);
  if (!body) return json({ error: 'Bad request.' }, 400);
  const asAuthor = body.asAuthor === true && isAdmin(request);
  try {
    const r = await createPost(deps, body, clientIp(request, clientAddress), { asAuthor });
    return r.ok ? json(r.value, 201) : json({ error: r.error }, r.status);
  } catch (e) {
    console.error('forum post failed', e instanceof Error ? e.message : e);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
};

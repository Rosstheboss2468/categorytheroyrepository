import type { APIRoute } from 'astro';
import { ADMIN_CHALLENGE, forumDeps, isAdmin, sameOrigin } from '../../../lib/forum/env';
import { adminAct, type AdminAction } from '../../../lib/forum/service';

export const prerender = false;

const ACTIONS = new Set<AdminAction>(['approve', 'hide', 'remove', 'delete', 'pause', 'resume']);

/** Plain HTML form posts from /discuss/admin; redirects back so it works without JavaScript. */
export const POST: APIRoute = async ({ request, redirect }) => {
  if (!isAdmin(request)) return new Response('Sign-in required.', { status: 401, headers: ADMIN_CHALLENGE });
  if (!sameOrigin(request)) return new Response('Bad origin.', { status: 403 });
  const deps = forumDeps();
  if (!deps) return new Response('The forum is not configured.', { status: 503 });
  const form = await request.formData();
  const action = String(form.get('action') ?? '') as AdminAction;
  if (!ACTIONS.has(action)) return new Response('Unknown action.', { status: 400 });
  const id = form.get('id') ? Number(form.get('id')) : undefined;
  const r = await adminAct(deps.store, action, id);
  if (!r.ok) return new Response(r.error, { status: r.status });
  return redirect(`/discuss/admin?done=${action}${id ? `#p${id}` : ''}`, 303);
};

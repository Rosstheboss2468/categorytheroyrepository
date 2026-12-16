import { useEffect, useId, useRef, useState } from 'react';
import Turnstile from './Turnstile';

interface Props {
  topic: string;
  siteKey: string;
  canPostAsAuthor: boolean;
  paused: boolean;
}

type State = { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; msg: string } | { kind: 'held' };

export default function PostForm({ topic, siteKey, canPostAsAuthor, paused }: Props) {
  const [body, setBody] = useState('');
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [asAuthor, setAsAuthor] = useState(canPostAsAuthor);
  const [token, setToken] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const area = useRef<HTMLTextAreaElement>(null);
  const ids = useId();

  // "Reply" buttons in the thread dispatch this event.
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<number>).detail;
      setReplyTo(id);
      area.current?.focus();
    };
    window.addEventListener('forum:reply', on);
    return () => window.removeEventListener('forum:reply', on);
  }, []);

  if (paused && !canPostAsAuthor) {
    return <p className="note" role="status">Posting is paused for now. Reading still works.</p>;
  }

  async function submit(e: { preventDefault(): void }) {
    e.preventDefault();
    if (state.kind === 'sending') return;
    if (!token && !(canPostAsAuthor && asAuthor)) { setState({ kind: 'error', msg: 'The human check is still running. Give it a second and try again.' }); return; }
    setState({ kind: 'sending' });
    try {
      const r = await fetch('/discuss/api/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, body, name, replyTo, website, token, asAuthor: canPostAsAuthor && asAuthor }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        setState({ kind: 'error', msg: j.error ?? 'Something went wrong. Please try again.' });
        setToken('');
        setResetKey((k) => k + 1);
        return;
      }
      if (j.status === 'held') {
        setBody('');
        setReplyTo(null);
        setState({ kind: 'held' });
        setToken('');
        setResetKey((k) => k + 1);
        return;
      }
      window.location.hash = `p${j.id}`;
      window.location.reload();
    } catch {
      setState({ kind: 'error', msg: 'Could not reach the server. Please try again.' });
    }
  }

  const left = 6000 - body.length;
  return (
    <form className="postform card" onSubmit={submit} noValidate>
      <h2 id={`${ids}-h`} style={{ marginTop: 0 }}>Add to this thread</h2>
      {replyTo !== null && (
        <p className="replying">
          Replying to <a href={`#p${replyTo}`}>#{replyTo}</a>{' '}
          <button type="button" className="linkish" onClick={() => setReplyTo(null)}>Cancel reply</button>
        </p>
      )}
      <label htmlFor={`${ids}-body`}>Your post</label>
      <textarea
        id={`${ids}-body`}
        ref={area}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={7}
        maxLength={6000}
        required
        aria-describedby={`${ids}-help`}
        placeholder="An objection, a counterexample, a reference, a question…"
      />
      <p id={`${ids}-help`} className="help">
        Plain text. Maths in <code>$…$</code> or <code>$$…$$</code>. Start a paragraph with <code>&gt;</code> to quote. Links to arXiv, DOI, nLab, MathOverflow and similar appear at once; other links wait for review. {left < 500 && <span>{left} characters left.</span>}
      </p>
      <label htmlFor={`${ids}-name`}>Name <span className="mute">(optional; leave blank to post as Anonymous)</span></label>
      <input id={`${ids}-name`} type="text" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="off" />
      <div className="hp" aria-hidden="true">
        <label htmlFor={`${ids}-website`}>Website</label>
        <input id={`${ids}-website`} type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      {canPostAsAuthor && (
        <label className="check"><input type="checkbox" checked={asAuthor} onChange={(e) => setAsAuthor(e.target.checked)} /> Post as the site author (shows an Author badge)</label>
      )}
      <Turnstile siteKey={siteKey} action="post" onToken={setToken} resetKey={resetKey} />
      <div className="row">
        <button className="btn primary" type="submit" disabled={state.kind === 'sending'}>{state.kind === 'sending' ? 'Posting…' : 'Post'}</button>
        <span className="mute small">No account. No cookies. Posts are public.</span>
      </div>
      <div aria-live="polite">
        {state.kind === 'error' && <p className="err">{state.msg}</p>}
        {state.kind === 'held' && <p className="ok">Thanks. Your post includes a link to a site that is not on the list, so it will appear once it has been reviewed.</p>}
      </div>
    </form>
  );
}

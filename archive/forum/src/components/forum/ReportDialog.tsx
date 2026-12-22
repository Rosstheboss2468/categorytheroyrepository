import { useEffect, useRef, useState } from 'react';
import Turnstile from './Turnstile';

/** One dialog per thread page; "Report" buttons dispatch forum:report with the post id. */
export default function ReportDialog({ siteKey }: { siteKey: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [id, setId] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  const [token, setToken] = useState('');
  const [resetKey, setResetKey] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const on = (e: Event) => {
      setId((e as CustomEvent<number>).detail);
      setReason('');
      setMsg(null);
      setResetKey((k) => k + 1);
      dlg.current?.showModal();
    };
    window.addEventListener('forum:report', on);
    return () => window.removeEventListener('forum:report', on);
  }, []);

  async function send(e: { preventDefault(): void }) {
    e.preventDefault();
    if (!token) { setMsg({ ok: false, text: 'The human check is still running. Try again in a second.' }); return; }
    setSending(true);
    try {
      const r = await fetch('/discuss/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, reason, token }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg({ ok: false, text: j.error ?? 'Something went wrong.' }); setToken(''); setResetKey((k) => k + 1); }
      else setMsg({ ok: true, text: j.hidden ? 'Thanks. The post is now hidden pending review.' : 'Thanks. The report has been recorded.' });
    } catch {
      setMsg({ ok: false, text: 'Could not reach the server.' });
    } finally {
      setSending(false);
    }
  }

  return (
    <dialog ref={dlg} className="report" aria-labelledby="report-h">
      <form onSubmit={send}>
        <h2 id="report-h" style={{ marginTop: 0 }}>Report post #{id}</h2>
        <p className="mute">Spam, abuse or personal information. Disagreement is not a reason to report. Three reports hide a post until it is reviewed.</p>
        <label htmlFor="report-reason">Reason <span className="mute">(optional)</span></label>
        <input id="report-reason" type="text" maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
        {id !== null && <Turnstile siteKey={siteKey} action="report" onToken={setToken} resetKey={resetKey} />}
        <div aria-live="polite">{msg && <p className={msg.ok ? 'ok' : 'err'}>{msg.text}</p>}</div>
        <div className="row">
          {!msg?.ok && <button className="btn primary" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send report'}</button>}
          <button className="btn" type="button" onClick={() => { dlg.current?.close(); if (msg?.ok) location.reload(); }}>Close</button>
        </div>
      </form>
    </dialog>
  );
}

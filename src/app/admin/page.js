'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

export default function AdminPage() {
  const [adminToken, setAdminToken] = useState('');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [overview, setOverview] = useState(null);
  const [riskSlug, setRiskSlug] = useState('kalyan');
  const [riskData, setRiskData] = useState(null);
  const [declSlug, setDeclSlug] = useState('kalyan');
  const [declSession, setDeclSession] = useState('OPEN');
  const [pannaInput, setPannaInput] = useState('');
  const [pannaPreview, setPannaPreview] = useState('Enter a 3-digit panna to preview Ank');
  const [dark, setDark] = useState(false);
  const [toast, setToast] = useState(null);

  const notify = useCallback((msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const apiFetch = useCallback(
    async (url, options = {}, overrideTok) => {
      const tok = overrideTok !== undefined ? overrideTok : adminToken;
      const headers = { ...(options.headers || {}) };
      if (tok) headers['x-admin-token'] = tok;
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401 && url !== '/api/v1/admin/login') {
        setAdminToken('');
        localStorage.removeItem('sara_admin_token');
      }
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      return data;
    },
    [adminToken]
  );

  const refreshAdmin = useCallback(
    async (overrideTok) => {
      const tok = overrideTok !== undefined ? overrideTok : adminToken;
      if (!tok) return;
      try {
        const [ov, rk] = await Promise.all([
          apiFetch('/api/v1/admin/overview', {}, tok),
          apiFetch(`/api/v1/admin/risk/${encodeURIComponent(riskSlug)}`, {}, tok),
        ]);
        setOverview(ov);
        setRiskData(rk);
      } catch (err) {
        notify(err.message, true);
      }
    },
    [adminToken, apiFetch, riskSlug, notify]
  );

  useEffect(() => {
    const saved = localStorage.getItem('sara_admin_token') || '';
    if (saved) {
      setAdminToken(saved);
      refreshAdmin(saved);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (adminToken) refreshAdmin();
  }, [riskSlug]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.body.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    if (pannaInput.length !== 3) {
      setPannaPreview('Enter a 3-digit panna to preview Ank');
      return;
    }
    apiFetch('/api/v1/admin/results/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ panna: pannaInput }),
    })
      .then((d) => setPannaPreview(`Valid Panna ${d.panna} → Ank ${d.ank}`))
      .catch((err) => setPannaPreview(err.message));
  }, [pannaInput, apiFetch]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await apiFetch(
        '/api/v1/admin/login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password }),
        },
        ''
      );
      setAdminToken(res.token);
      localStorage.setItem('sara_admin_token', res.token);
      setPassword('');
      await refreshAdmin(res.token);
      notify('Admin login successful');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  if (!adminToken) {
    return (
      <div className="container" style={{ maxWidth: 420, paddingTop: 72 }}>
        <div className="card">
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div className="brand-badge" style={{ margin: '0 auto 10px', width: 46, height: 46 }}>S</div>
            <h2 style={{ margin: 0 }}>SARA777 Admin Panel</h2>
            <p className="muted">Sign in to manage markets, bids, wallets &amp; results</p>
          </div>
          <form className="stack-form" onSubmit={handleAdminLogin}>
            <label>
              Admin Username
              <input value={username} onChange={(e) => setUsername(e.target.value)} required />
            </label>
            <label>
              Admin Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" required />
            </label>
            {authError && <div style={{ color: '#dc2626', fontSize: 12, fontWeight: 700 }}>{authError}</div>}
            <button className="btn-amber-pill full-width" type="submit">Login to /admin</button>
            <Link href="/" className="btn-soft-pill full-width" style={{ textAlign: 'center', textDecoration: 'none' }}>
              &larr; Back to Website
            </Link>
          </form>
        </div>
      </div>
    );
  }

  const s = overview?.summary;

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-badge">S</span>
            <span className="brand-text">
              SARA777 <small style={{ fontSize: 12, color: 'var(--amber-dark)' }}>ADMIN (/admin)</small>
            </span>
          </Link>
          <nav className="main-nav">
            <Link className="nav-item" href="/" style={{ textDecoration: 'none' }}>
              &larr; Back to Website
            </Link>
          </nav>
          <div className="topbar-actions">
            <span className={`badge ${s?.supabaseConnected ? 'badge-WON' : 'badge-PENDING'}`}>
              {s?.supabaseConnected ? 'Supabase Connected' : 'In-Memory Mode'}
            </span>
            <button className="btn-amber-pill" onClick={() => refreshAdmin()} type="button">↻ Refresh</button>
            <button
              className="btn-danger"
              onClick={async () => {
                await apiFetch('/api/v1/admin/logout', { method: 'POST' }).catch(() => {});
                setAdminToken('');
                localStorage.removeItem('sara_admin_token');
                setOverview(null);
              }}
              type="button"
            >
              Logout
            </button>
            <button className="icon-circle" onClick={() => setDark((d) => !d)} type="button" title="Toggle theme">
              {dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="toast" style={{ borderColor: toast.isError ? '#dc2626' : '#f59e0b' }}>
          {toast.msg}
        </div>
      )}

      <main className="container section-stack">
        <div className="kpi-row">
          <div className="kpi-card"><span>Total Deposits</span><strong>₹{(s?.totalDeposits || 0).toLocaleString('en-IN')}</strong></div>
          <div className="kpi-card"><span>Total Withdrawals</span><strong>₹{(s?.totalWithdrawals || 0).toLocaleString('en-IN')}</strong></div>
          <div className="kpi-card"><span>Total Bid Collection</span><strong>₹{(s?.totalBidCollection || 0).toLocaleString('en-IN')}</strong></div>
          <div className="kpi-card gold"><span>Net Profit / Loss</span><strong>₹{(s?.netProfitLoss || 0).toLocaleString('en-IN')}</strong></div>
          <div className="kpi-card"><span>Player Accounts</span><strong>{s ? `${s.activeUsers}/${s.totalUsers}` : '0'}</strong></div>
        </div>

        <div className="two-col">
          <div className="card">
            <h3>Result Declaration &amp; Revert Control</h3>
            <p className="muted">Validates against 220-panna master with live Ank preview &amp; atomic settlement</p>
            <form
              className="stack-form"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await apiFetch('/api/v1/admin/results/declare', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ marketSlug: declSlug, session: declSession, panna: pannaInput }),
                  });
                  notify(`Declared ${res.market.name} ${declSession}: Settled ${res.settledCount} bids (Payout ₹${res.totalPayout})`);
                  await refreshAdmin();
                } catch (err) {
                  notify(err.message, true);
                }
              }}
            >
              <div className="form-row">
                <label>Market
                  <select value={declSlug} onChange={(e) => setDeclSlug(e.target.value)}>
                    {(overview?.markets || []).map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
                  </select>
                </label>
                <label>Session
                  <select value={declSession} onChange={(e) => setDeclSession(e.target.value)}>
                    <option value="OPEN">OPEN</option><option value="CLOSE">CLOSE</option>
                  </select>
                </label>
              </div>
              <label>3-Digit Panna (e.g. 130, 456, 777)
                <input value={pannaInput} onChange={(e) => setPannaInput(e.target.value)} maxLength={3} required />
              </label>
              <div className="preview-box">{pannaPreview}</div>
              <div className="form-row">
                <button className="btn-amber-pill" type="submit">Declare &amp; Settle</button>
                <button
                  className="btn-danger"
                  onClick={async () => {
                    try {
                      const res = await apiFetch('/api/v1/admin/results/revert', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ marketSlug: declSlug, session: declSession }),
                      });
                      notify(`Reverted ${res.market.name} ${declSession}: ${res.revertedCount} bids reset, ₹${res.reversedAmount} reversed`);
                      await refreshAdmin();
                    } catch (err) {
                      notify(err.message, true);
                    }
                  }}
                  type="button"
                >
                  Revert Session Result
                </button>
              </div>
            </form>
          </div>

          <div className="card">
            <div className="section-head compact">
              <div><h3>Live Bid Load (Risk Exposure)</h3><p className="muted">Digit-wise (0–9) &amp; Panna-wise liability</p></div>
              <select value={riskSlug} onChange={(e) => setRiskSlug(e.target.value)} style={{ width: 'auto' }}>
                {(overview?.markets || []).map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
              </select>
            </div>
            <div className="risk-bars">
              {(riskData?.digitExposure || []).map((d) => (
                <div key={d.digit} className="risk-bar-card">
                  <span>Ank {d.digit}</span><strong>₹{d.totalStake}</strong><div className="muted">Liab ₹{d.potentialLiability}</div>
                </div>
              ))}
            </div>
            <h4 className="subhead">Top Panna Exposure</h4>
            <div className="list-stack compact">
              {riskData?.topPannas?.length ? (
                riskData.topPannas.slice(0, 8).map((p) => (
                  <div key={p.panna} className="list-item">
                    <strong>Panna {p.panna} ({p.type} · Ank {p.ank})</strong>
                    <span>Stake ₹{p.totalStake} · Liability <strong style={{ color: '#dc2626' }}>₹{p.potentialLiability}</strong></span>
                  </div>
                ))
              ) : (
                <p className="muted">No pending panna exposure.</p>
              )}
            </div>
          </div>
        </div>

        <div className="two-col">
          <div className="card">
            <h3>Player Accounts &amp; Wallets</h3>
            <div className="list-stack" style={{ marginTop: 10 }}>
              {(overview?.users || []).map((u) => (
                <div key={u.id} className="list-item">
                  <div>
                    <strong>{u.username} ({u.mobile})</strong>
                    <div className="muted">{u.id} · Main ₹{u.wallet.mainBalance} · Dep ₹{u.wallet.depositBalance} · Bids: {u.bidCount}</div>
                  </div>
                  <div className="form-row">
                    <button
                      className="btn-soft-pill"
                      onClick={async () => {
                        await apiFetch(`/api/v1/admin/users/${u.id}/adjust`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ amount: 500, note: 'Admin Bonus Credit' }),
                        });
                        notify('Wallet adjusted (+₹500)');
                        await refreshAdmin();
                      }}
                      type="button"
                    >
                      +₹500
                    </button>
                    <button
                      className="btn-danger"
                      onClick={async () => {
                        await apiFetch(`/api/v1/admin/users/${u.id}/toggle-status`, { method: 'POST' });
                        notify('Player status updated');
                        await refreshAdmin();
                      }}
                      type="button"
                    >
                      {u.status === 'ACTIVE' ? 'Block' : 'Unblock'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>All Player Bids</h3>
            <div className="list-stack" style={{ marginTop: 10 }}>
              {(overview?.bets || []).slice(0, 40).map((b) => (
                <div key={b.id} className="list-item">
                  <div><strong>{b.username} · {b.marketName} ({b.betType}: {b.pick})</strong><div className="muted">{b.id} · {b.session} · Stake ₹{b.stake}</div></div>
                  <span className={`badge badge-${b.status}`}>{b.status}{b.status === 'WON' ? ` +₹${b.wonAmount}` : ''}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="two-col">
          <div className="card">
            <h3>Finance Queues (Deposits &amp; Withdrawals)</h3>
            <div className="list-stack" style={{ marginTop: 10 }}>
              {[...(overview?.deposits || []).map((d) => ({ kind: 'DEP', ...d })), ...(overview?.withdrawals || []).map((w) => ({ kind: 'WDR', ...w }))].map((it) => (
                <div key={it.id} className="list-item">
                  <div><strong>{it.username} · {it.kind === 'DEP' ? 'Deposit' : 'Withdraw'} ₹{it.amount}</strong><div className="muted">{it.id} · {it.utrNumber || it.destination || ''}</div></div>
                  <div className="form-row">
                    {it.status === 'PENDING' && it.kind === 'DEP' ? (
                      <>
                        <button className="btn-amber-pill" onClick={() => apiFetch(`/api/v1/admin/deposits/${it.id}/approve`, { method: 'POST' }).then(() => refreshAdmin())} type="button">Approve</button>
                        <button className="btn-danger" onClick={() => apiFetch(`/api/v1/admin/deposits/${it.id}/reject`, { method: 'POST' }).then(() => refreshAdmin())} type="button">Reject</button>
                      </>
                    ) : it.status === 'PENDING' && it.kind === 'WDR' ? (
                      <>
                        <button className="btn-amber-pill" onClick={() => apiFetch(`/api/v1/admin/withdrawals/${it.id}/pay`, { method: 'POST' }).then(() => refreshAdmin())} type="button">Mark Paid</button>
                        <button className="btn-danger" onClick={() => apiFetch(`/api/v1/admin/withdrawals/${it.id}/reject`, { method: 'POST' }).then(() => refreshAdmin())} type="button">Reject</button>
                      </>
                    ) : (
                      <span className={`badge badge-${it.status}`}>{it.status}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h3>Immutable Audit Log</h3>
            <div className="list-stack" style={{ marginTop: 10 }}>
              {(overview?.auditLog || []).slice(0, 25).map((a) => (
                <div key={a.id} className="list-item">
                  <div><strong>{a.action} · {a.target}</strong><div className="muted">{a.details}</div></div>
                  <span className="muted">{a.actor}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

const TABS = [
  { id: 'DASHBOARD', label: '📊 Dashboard' },
  { id: 'RESULTS', label: '🎯 Declare Result' },
  { id: 'GAMES', label: '🎲 Games & Rates' },
  { id: 'PLAYERS', label: '👥 Players & Bids' },
  { id: 'FINANCE', label: '💳 Finance' },
  { id: 'SETTINGS', label: '⚙️ App Settings' },
  { id: 'AUDIT', label: '📜 Audit Log' },
];

export default function AdminPage() {
  const [adminToken, setAdminToken] = useState('');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('DASHBOARD');

  const [overview, setOverview] = useState(null);
  const [riskSlug, setRiskSlug] = useState('kalyan');
  const [riskData, setRiskData] = useState(null);
  const [declSlug, setDeclSlug] = useState('kalyan');
  const [declSession, setDeclSession] = useState('OPEN');
  const [pannaInput, setPannaInput] = useState('');
  const [pannaPreview, setPannaPreview] = useState('Enter a 3-digit panna to preview Ank');
  const [settingsForm, setSettingsForm] = useState(null);
  const [ratesForm, setRatesForm] = useState(null);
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
        setSettingsForm((prev) => prev || ov.settings);
        setRatesForm((prev) => prev || ov.gameRates);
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
            <h2 style={{ margin: 0 }}>SARA777 Game Admin</h2>
            <p className="muted">Sign in to manage app games, bids, wallets &amp; results</p>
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
          <div className="brand">
            <span className="brand-badge">S</span>
            <span className="brand-text">
              SARA777 <small style={{ fontSize: 12, color: 'var(--amber-dark)' }}>GAME ADMIN</small>
            </span>
          </div>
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
        {/* Admin Navigation Tabs */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`game-pill-tab ${activeTab === t.id ? 'active' : ''}`}
              style={{ whiteSpace: 'nowrap', padding: '9px 16px' }}
              onClick={() => setActiveTab(t.id)}
              type="button"
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* KPI Row (always visible on Dashboard) */}
        {activeTab === 'DASHBOARD' && (
          <>
            <div className="kpi-row">
              <div className="kpi-card"><span>Total Deposits</span><strong>₹{(s?.totalDeposits || 0).toLocaleString('en-IN')}</strong></div>
              <div className="kpi-card"><span>Total Withdrawals</span><strong>₹{(s?.totalWithdrawals || 0).toLocaleString('en-IN')}</strong></div>
              <div className="kpi-card"><span>Total Bid Collection</span><strong>₹{(s?.totalBidCollection || 0).toLocaleString('en-IN')}</strong></div>
              <div className="kpi-card gold"><span>Net Profit / Loss</span><strong>₹{(s?.netProfitLoss || 0).toLocaleString('en-IN')}</strong></div>
              <div className="kpi-card"><span>Player Accounts</span><strong>{s ? `${s.activeUsers}/${s.totalUsers}` : '0'}</strong></div>
            </div>

            <div className="card">
              <div className="section-head compact">
                <div><h3>Live Bid Load (Risk Exposure)</h3><p className="muted">Digit-wise (0–9) &amp; Panna-wise pending liability before result</p></div>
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
          </>
        )}

        {/* Declare Result */}
        {activeTab === 'RESULTS' && (
          <div className="card" style={{ maxWidth: 620 }}>
            <h3>Result Declaration &amp; Revert Control</h3>
            <p className="muted">Validates against 220-panna master with live Ank preview &amp; atomic two-phase settlement</p>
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
        )}

        {/* Games & Rates */}
        {activeTab === 'GAMES' && (
          <div className="two-col">
            <div className="card">
              <h3>Manage App Markets &amp; Timings</h3>
              <p className="muted">Switch market state (Running / Close Only / Closed) live</p>
              <div className="list-stack" style={{ marginTop: 10 }}>
                {(overview?.markets || []).map((m) => (
                  <div key={m.slug} className="list-item">
                    <div>
                      <strong>{m.name}</strong>
                      <div className="muted">{m.openTime} – {m.closeTime} · {m.openPanna}-{m.jodi}-{m.closePanna}</div>
                    </div>
                    <select
                      value={m.windowState}
                      style={{ width: 'auto' }}
                      onChange={async (e) => {
                        await apiFetch('/api/v1/admin/markets', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ slug: m.slug, windowState: e.target.value }),
                        });
                        notify(`Updated ${m.name} status`);
                        await refreshAdmin();
                      }}
                    >
                      <option value="OPEN_RUNNING">Running (Open)</option>
                      <option value="OPEN_CLOSED">Close Only</option>
                      <option value="MARKET_CLOSED">Closed</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3>Game Payout Rates (₹10 Stake)</h3>
              <p className="muted">Configure payout win units per bet type</p>
              {ratesForm && (
                <form
                  className="stack-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await apiFetch('/api/v1/admin/settings', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ gameRates: ratesForm }),
                    });
                    notify('Game payout rates saved');
                    await refreshAdmin();
                  }}
                >
                  {Object.entries(ratesForm).map(([key, r]) => (
                    <div key={key} className="list-item">
                      <strong>{r.label}</strong>
                      <input
                        type="number"
                        value={r.winUnit}
                        style={{ width: 110 }}
                        onChange={(e) =>
                          setRatesForm((prev) => ({
                            ...prev,
                            [key]: { ...prev[key], winUnit: Number(e.target.value) },
                          }))
                        }
                      />
                    </div>
                  ))}
                  <button className="btn-amber-pill" type="submit">Save Game Rates</button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Players & Bids */}
        {activeTab === 'PLAYERS' && (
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
        )}

        {/* Finance Queues */}
        {activeTab === 'FINANCE' && (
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
        )}

        {/* App Settings */}
        {activeTab === 'SETTINGS' && settingsForm && (
          <div className="card" style={{ maxWidth: 680 }}>
            <h3>App Settings &amp; Limits</h3>
            <p className="muted">Configure UPI ID, deposit/withdrawal/bid limits, WhatsApp support &amp; APK version</p>
            <form
              className="stack-form"
              onSubmit={async (e) => {
                e.preventDefault();
                await apiFetch('/api/v1/admin/settings', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(settingsForm),
                });
                notify('App settings saved');
                await refreshAdmin();
              }}
            >
              <div className="form-row">
                <label>Active Admin UPI ID
                  <input value={settingsForm.activeUpiId} onChange={(e) => setSettingsForm((p) => ({ ...p, activeUpiId: e.target.value }))} />
                </label>
                <label>WhatsApp Support
                  <input value={settingsForm.whatsappSupport} onChange={(e) => setSettingsForm((p) => ({ ...p, whatsappSupport: e.target.value }))} />
                </label>
              </div>
              <div className="form-row">
                <label>Min Deposit (₹)
                  <input type="number" value={settingsForm.minDeposit} onChange={(e) => setSettingsForm((p) => ({ ...p, minDeposit: Number(e.target.value) }))} />
                </label>
                <label>Min Withdrawal (₹)
                  <input type="number" value={settingsForm.minWithdrawal} onChange={(e) => setSettingsForm((p) => ({ ...p, minWithdrawal: Number(e.target.value) }))} />
                </label>
                <label>APK Version
                  <input value={settingsForm.apkVersion} onChange={(e) => setSettingsForm((p) => ({ ...p, apkVersion: e.target.value }))} />
                </label>
              </div>
              <label>Marquee Notice Text
                <input value={settingsForm.noticeText} onChange={(e) => setSettingsForm((p) => ({ ...p, noticeText: e.target.value }))} />
              </label>
              <button className="btn-amber-pill" type="submit">Save App Settings</button>
            </form>
          </div>
        )}

        {/* Audit Log */}
        {activeTab === 'AUDIT' && (
          <div className="card">
            <h3>Immutable Audit Log</h3>
            <div className="list-stack" style={{ marginTop: 10 }}>
              {(overview?.auditLog || []).slice(0, 30).map((a) => (
                <div key={a.id} className="list-item">
                  <div><strong>{a.action} · {a.target}</strong><div className="muted">{a.details}</div></div>
                  <span className="muted">{a.actor}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </>
  );
}

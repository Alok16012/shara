'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

export default function GameHomePage() {
  const [token, setToken] = useState('');
  const [bootstrap, setBootstrap] = useState(null);
  const [markets, setMarkets] = useState([]);
  const [starline, setStarline] = useState([]);
  const [jackpot, setJackpot] = useState([]);

  const [marketTab, setMarketTab] = useState('MAIN'); // 'MAIN' | 'STARLINE' | 'JACKPOT'
  const [bottomTab, setBottomTab] = useState('HOME'); // 'BIDS' | 'PASSBOOK' | 'HOME' | 'FUNDS'
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [infoMarket, setInfoMarket] = useState(null);

  // Auth Modal
  const [authModal, setAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState('otp');
  const [otpMobile, setOtpMobile] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpIsExisting, setOtpIsExisting] = useState(true);
  const [otpName, setOtpName] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [loginMobile, setLoginMobile] = useState('9876543210');
  const [loginMpin, setLoginMpin] = useState('1234');
  const [regName, setRegName] = useState('');
  const [regMobile, setRegMobile] = useState('');
  const [regMpin, setRegMpin] = useState('');

  // 3-Tap Play Modal
  const [playModal, setPlayModal] = useState(false);
  const [playMarket, setPlayMarket] = useState('kalyan');
  const [playSession, setPlaySession] = useState('OPEN');
  const [playBetType, setPlayBetType] = useState('SINGLE_DIGIT');
  const [playPick, setPlayPick] = useState('');
  const [playStake, setPlayStake] = useState(100);
  const [pannaSuggestions, setPannaSuggestions] = useState([]);

  // Wallet & Bids
  const [walletData, setWalletData] = useState(null);
  const [myBids, setMyBids] = useState([]);
  const [depMethod, setDepMethod] = useState('UPI_AUTO');
  const [depAmount, setDepAmount] = useState(1000);
  const [depUtr, setDepUtr] = useState('');
  const [wdMethod, setWdMethod] = useState('UPI');
  const [wdAmount, setWdAmount] = useState(500);

  const notify = useCallback((msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const apiFetch = useCallback(
    async (url, options = {}, overrideTok) => {
      const activeTok = overrideTok !== undefined ? overrideTok : token;
      const headers = { ...(options.headers || {}) };
      if (activeTok) headers['x-player-token'] = activeTok;
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      return data;
    },
    [token]
  );

  const loadAll = useCallback(
    async (overrideTok) => {
      const [b, m, sl, jp] = await Promise.all([
        apiFetch('/api/v1/bootstrap', {}, overrideTok),
        apiFetch('/api/v1/markets', {}, overrideTok),
        apiFetch('/api/v1/starline', {}, overrideTok),
        apiFetch('/api/v1/jackpot', {}, overrideTok),
      ]);
      setBootstrap(b);
      setMarkets(m.markets);
      setStarline(sl.slots);
      setJackpot(jp.slots);
    },
    [apiFetch]
  );

  const loadWalletAndBids = useCallback(
    async (overrideTok) => {
      try {
        const [w, b] = await Promise.all([
          apiFetch('/api/v1/wallet', {}, overrideTok),
          apiFetch('/api/v1/bets', {}, overrideTok),
        ]);
        setWalletData(w);
        setMyBids(b.bets);
      } catch {
        // Not logged in yet
      }
    },
    [apiFetch]
  );

  useEffect(() => {
    const saved = localStorage.getItem('sara_player_token') || '';
    setToken(saved);
    loadAll(saved);
    if (saved) loadWalletAndBids(saved);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!['SP', 'DP', 'TP'].includes(playBetType)) {
      setPannaSuggestions([]);
      return;
    }
    apiFetch(`/api/v1/pannas/suggest?type=${playBetType}&q=${encodeURIComponent(playPick)}`)
      .then((d) => setPannaSuggestions(d.matches.slice(0, 10)))
      .catch(() => {});
  }, [playBetType, playPick, apiFetch]);

  const requireAuth = (action) => {
    if (!bootstrap?.user) {
      setAuthModal(true);
      notify('Please login first to continue');
      return false;
    }
    action();
    return true;
  };

  const handleAuthSuccess = async (res, msg) => {
    setToken(res.token);
    localStorage.setItem('sara_player_token', res.token);
    setBootstrap((prev) => ({ ...(prev || {}), user: res.user, wallet: res.wallet }));
    setAuthModal(false);
    await Promise.all([loadAll(res.token), loadWalletAndBids(res.token)]);
    notify(msg);
  };

  const balanceVal = bootstrap?.wallet?.totalBalance ?? 0;

  if (bootstrap && !bootstrap.user) {
    return (
      <div className="game-app-shell" style={{ padding: '40px 16px' }}>
        {toast && (
          <div className="toast" style={{ borderColor: toast.isError ? '#dc2626' : '#f59e0b' }}>
            {toast.msg}
          </div>
        )}
        <div className="card" style={{ maxWidth: 420, margin: '24px auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div className="brand-badge" style={{ margin: '0 auto 10px', width: 48, height: 48 }}>S</div>
            <h2 style={{ margin: 0 }}>SARA777 Player Login</h2>
            <p className="muted">Sign in with SMS OTP or 4-digit MPIN to play</p>
          </div>
          <div className="seg-group" style={{ width: '100%', marginBottom: 14 }}>
            <button className={`seg-btn ${authTab === 'otp' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setAuthTab('otp')} type="button">OTP Login</button>
            <button className={`seg-btn ${authTab === 'login' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setAuthTab('login')} type="button">MPIN Login</button>
          </div>
          {authTab === 'otp' ? (
            <form
              className="stack-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setOtpLoading(true);
                try {
                  if (!otpSent) {
                    const res = await apiFetch('/api/v1/auth/otp/send', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ mobile: otpMobile }),
                    });
                    setOtpSent(true);
                    setOtpIsExisting(res.isExisting);
                    notify(`OTP sent to +91-${res.mobile}`);
                  } else {
                    const res = await apiFetch('/api/v1/auth/otp/verify', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ mobile: otpMobile, otp: otpCode, username: otpName }),
                    });
                    setOtpSent(false);
                    setOtpCode('');
                    await handleAuthSuccess(res, res.isNewUser ? `Welcome ${res.user.username}! ₹500 Bonus added.` : `Welcome ${res.user.username}!`);
                  }
                } catch (err) {
                  notify(err.message, true);
                } finally {
                  setOtpLoading(false);
                }
              }}
            >
              <label>10-Digit Mobile Number
                <input value={otpMobile} onChange={(e) => setOtpMobile(e.target.value)} maxLength={10} placeholder="e.g. 9876543210" disabled={otpSent} required />
              </label>
              {otpSent && (
                <>
                  <label>Enter 4-Digit SMS OTP
                    <input value={otpCode} onChange={(e) => setOtpCode(e.target.value)} maxLength={4} placeholder="4-digit OTP" required />
                  </label>
                  {!otpIsExisting && (
                    <label>Your Name (Optional)
                      <input value={otpName} onChange={(e) => setOtpName(e.target.value)} placeholder="e.g. Rahul Sharma" />
                    </label>
                  )}
                </>
              )}
              <button className="btn-amber-pill full-width" disabled={otpLoading} type="submit">
                {otpLoading ? 'Please wait...' : otpSent ? 'Verify OTP & Login' : 'Send OTP via SMS'}
              </button>
              {otpSent && (
                <button className="btn-soft-pill full-width" onClick={() => { setOtpSent(false); setOtpCode(''); }} type="button">
                  Change Mobile Number
                </button>
              )}
            </form>
          ) : (
            <form
              className="stack-form"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await apiFetch('/api/v1/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ mobile: loginMobile, mpin: loginMpin }),
                  });
                  await handleAuthSuccess(res, `Welcome ${res.user.username}!`);
                } catch (err) {
                  notify(err.message, true);
                }
              }}
            >
              <label>10-Digit Mobile <input value={loginMobile} onChange={(e) => setLoginMobile(e.target.value)} maxLength={10} required /></label>
              <label>4-Digit MPIN <input type="password" value={loginMpin} onChange={(e) => setLoginMpin(e.target.value)} maxLength={4} required /></label>
              <button className="btn-amber-pill full-width" type="submit">Login</button>
              <button
                className="btn-soft-pill full-width"
                onClick={async () => {
                  const res = await apiFetch('/api/v1/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ mobile: '9876543210', mpin: '1234' }),
                  });
                  await handleAuthSuccess(res, `Logged in as ${res.user.username}`);
                }}
                type="button"
              >
                1-Click Demo Login (Ashish · 9876543210)
              </button>
            </form>
          )}
          <div style={{ marginTop: 14, textAlign: 'center' }}>
            <Link href="/" className="text-btn" style={{ textDecoration: 'none' }}>&larr; Back to Website</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-app-shell">
      {/* Top App Bar */}
      <header className="game-topbar">
        <div className="game-topbar-left">
          <button className="game-circle-btn" onClick={() => setDrawerOpen((d) => !d)} type="button" aria-label="Menu">
            ☰
          </button>
          <Link href="/" className="brand" style={{ textDecoration: 'none' }}>
            <span className="brand-badge">S</span>
            <span className="brand-text">SARA777</span>
          </Link>
        </div>
        <div className="game-topbar-right">
          <button
            className="game-wallet-chip"
            onClick={() => requireAuth(() => { setBottomTab('FUNDS'); loadWalletAndBids(); })}
            type="button"
          >
            <span className="coin-dot">₹</span>
            <strong>{balanceVal.toFixed(2)}</strong>
          </button>
          <button
            className="game-circle-btn"
            onClick={() => notify(bootstrap?.settings?.noticeText || 'Instant 5s settlement active!')}
            type="button"
            aria-label="Notifications"
          >
            🔔
          </button>
        </div>
      </header>

      {drawerOpen && (
        <div className="mobile-drawer" style={{ display: 'flex' }}>
          <Link className="drawer-link" href="/">🌐 Main Website (Charts &amp; Info)</Link>
          {bootstrap?.user ? (
            <button
              className="btn-danger"
              onClick={async () => {
                await apiFetch('/api/v1/auth/logout', { method: 'POST' }).catch(() => {});
                setToken('');
                localStorage.removeItem('sara_player_token');
                setWalletData(null);
                setMyBids([]);
                await loadAll('');
                setDrawerOpen(false);
                notify('Logged out');
              }}
              type="button"
            >
              Logout ({bootstrap.user.username})
            </button>
          ) : (
            <button className="btn-amber-pill full-width" onClick={() => { setAuthModal(true); setDrawerOpen(false); }} type="button">
              Login / Register
            </button>
          )}
        </div>
      )}

      {/* Live Notice Ticker */}
      <div className="game-ticker-strip">
        <span className="game-live-badge"><i /> LIVE</span>
        <div className="game-ticker-scroll">
          <span>SARA777 Family 🎉 Step In like a Player · Fast Auto-UPI Deposits &amp; 5-Second Settlement Active!</span>
        </div>
      </div>

      {toast && (
        <div className="toast" style={{ borderColor: toast.isError ? '#dc2626' : '#f59e0b' }}>
          {toast.msg}
        </div>
      )}

      <main className="game-main">
        {bottomTab === 'HOME' && (
          <>
            {/* 4 Quick Action Tiles */}
            <div className="game-quick-card">
              <button className="game-quick-item" onClick={() => requireAuth(() => { setBottomTab('FUNDS'); loadWalletAndBids(); })} type="button">
                <span className="game-quick-icon">⬇</span>
                <span>Deposit</span>
              </button>
              <button className="game-quick-item" onClick={() => requireAuth(() => { setBottomTab('FUNDS'); loadWalletAndBids(); })} type="button">
                <span className="game-quick-icon">⬆</span>
                <span>Withdraw</span>
              </button>
              <button className="game-quick-item" onClick={() => notify(`WhatsApp: ${bootstrap?.settings?.whatsappSupport || '+91-98765-00777'}`)} type="button">
                <span className="game-quick-icon">💬</span>
                <span>WhatsApp</span>
              </button>
              <a className="game-quick-item" href="tel:+919876500777" style={{ textDecoration: 'none' }}>
                <span className="game-quick-icon">📞</span>
                <span>Call Us</span>
              </a>
            </div>

            {/* 3 Pill Tabs */}
            <div className="game-pill-tabs">
              <button className={`game-pill-tab ${marketTab === 'MAIN' ? 'active' : ''}`} onClick={() => setMarketTab('MAIN')} type="button">
                Main Markets
              </button>
              <button className={`game-pill-tab ${marketTab === 'STARLINE' ? 'active' : ''}`} onClick={() => setMarketTab('STARLINE')} type="button">
                Starline
              </button>
              <button className={`game-pill-tab ${marketTab === 'JACKPOT' ? 'active' : ''}`} onClick={() => setMarketTab('JACKPOT')} type="button">
                Jackpot
              </button>
            </div>

            {/* Market Cards */}
            <div className="game-cards-stack">
              {marketTab === 'MAIN' &&
                markets.map((m) => {
                  const canPlay = m.windowState !== 'MARKET_CLOSED';
                  const statusLabel =
                    m.windowState === 'OPEN_RUNNING' ? 'Running' : m.windowState === 'OPEN_CLOSED' ? 'Close Only' : 'Closed';
                  const statusCls =
                    m.windowState === 'OPEN_RUNNING' ? 'open' : m.windowState === 'OPEN_CLOSED' ? 'close' : 'closed';

                  return (
                    <article key={m.slug} className="game-market-card">
                      <div className="game-card-body">
                        <div>
                          <div className="game-card-title">
                            <span>{m.name}</span>
                            <button className="info-icon-btn" onClick={() => setInfoMarket(m)} type="button" aria-label="Timings">
                              ⓘ
                            </button>
                          </div>
                          <div className="game-card-num">{m.openPanna}-{m.jodi}-{m.closePanna}</div>
                        </div>
                        <span className={`game-status-badge ${statusCls}`}>• {statusLabel}</span>
                        <button
                          className={`game-play-btn ${canPlay ? 'active' : ''}`}
                          disabled={!canPlay}
                          onClick={() =>
                            requireAuth(() => {
                              setPlayMarket(m.slug);
                              setPlaySession(m.windowState === 'OPEN_CLOSED' ? 'CLOSE' : 'OPEN');
                              setPlayModal(true);
                            })
                          }
                          type="button"
                        >
                          ▶ Play
                        </button>
                      </div>
                      <div className="game-card-footer">
                        <span>🕒 Open Bids: <strong>{m.openTime}</strong></span>
                        <span>🕒 Close Bids: <strong>{m.closeTime}</strong></span>
                      </div>
                    </article>
                  );
                })}

              {marketTab === 'STARLINE' &&
                starline.map((s) => (
                  <article key={s.time} className="game-market-card">
                    <div className="game-card-body">
                      <div>
                        <div className="game-card-title">
                          <span>STARLINE {s.time}</span>
                          <button
                            className="info-icon-btn"
                            onClick={() =>
                              setInfoMarket({
                                name: `STARLINE ${s.time}`,
                                openTime: s.time,
                                closeTime: null,
                                windowState: s.status === 'DECLARED' ? 'MARKET_CLOSED' : 'OPEN_RUNNING',
                                isSlot: true,
                              })
                            }
                            type="button"
                          >
                            ⓘ
                          </button>
                        </div>
                        <div className="game-card-num">{s.panna}-{s.digit}</div>
                      </div>
                      <span className={`game-status-badge ${s.status === 'DECLARED' ? 'closed' : 'open'}`}>
                        • {s.status === 'DECLARED' ? 'Declared' : 'Running'}
                      </span>
                      <button
                        className="game-play-btn active"
                        onClick={() => requireAuth(() => { setPlayMarket('kalyan'); setPlayModal(true); })}
                        type="button"
                      >
                        ▶ Play
                      </button>
                    </div>
                    <div className="game-card-footer">
                      <span>🕒 Draw Time: <strong>{s.time}</strong></span>
                      <span>Single Session</span>
                    </div>
                  </article>
                ))}

              {marketTab === 'JACKPOT' &&
                jackpot.map((j) => (
                  <article key={j.time} className="game-market-card">
                    <div className="game-card-body">
                      <div>
                        <div className="game-card-title">
                          <span>JACKPOT {j.time}</span>
                          <button
                            className="info-icon-btn"
                            onClick={() =>
                              setInfoMarket({
                                name: `JACKPOT ${j.time}`,
                                openTime: j.time,
                                closeTime: null,
                                windowState: j.status === 'DECLARED' ? 'MARKET_CLOSED' : 'OPEN_RUNNING',
                                isSlot: true,
                              })
                            }
                            type="button"
                          >
                            ⓘ
                          </button>
                        </div>
                        <div className="game-card-num">{j.jodi}</div>
                      </div>
                      <span className={`game-status-badge ${j.status === 'DECLARED' ? 'closed' : 'open'}`}>
                        • {j.status === 'DECLARED' ? 'Declared' : 'Running'}
                      </span>
                      <button
                        className="game-play-btn active"
                        onClick={() => requireAuth(() => { setPlayMarket('kalyan'); setPlayModal(true); })}
                        type="button"
                      >
                        ▶ Play
                      </button>
                    </div>
                    <div className="game-card-footer">
                      <span>🕒 Draw Time: <strong>{j.time}</strong></span>
                      <span>Jodi Only</span>
                    </div>
                  </article>
                ))}
            </div>
          </>
        )}

        {bottomTab === 'BIDS' && (
          <div className="card">
            <h3>My Bids</h3>
            <div className="list-stack" style={{ marginTop: 10 }}>
              {myBids.length ? (
                myBids.map((b) => (
                  <div key={b.id} className="list-item">
                    <div><strong>{b.marketName} · {b.betType} ({b.pick})</strong><div className="muted">{b.id} · Stake ₹{b.stake}</div></div>
                    <span className={`badge badge-${b.status}`}>{b.status}</span>
                  </div>
                ))
              ) : (
                <p className="muted">No bids placed yet.</p>
              )}
            </div>
          </div>
        )}

        {bottomTab === 'PASSBOOK' && (
          <div className="card">
            <h3>Passbook Ledger</h3>
            <div className="list-stack" style={{ marginTop: 10 }}>
              {(walletData?.ledger || []).map((l) => (
                <div key={l.id} className="list-item">
                  <div><strong>{l.type}</strong><div className="muted">{l.note}</div></div>
                  <strong style={{ color: l.amount >= 0 ? '#16a34a' : '#dc2626' }}>{l.amount >= 0 ? '+' : ''}₹{l.amount}</strong>
                </div>
              ))}
            </div>
          </div>
        )}

        {bottomTab === 'FUNDS' && (
          <div className="section-stack" style={{ padding: 0 }}>
            <div className="card">
              <h3>Add Funds (Deposit)</h3>
              <form
                className="stack-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const res = await apiFetch('/api/v1/wallet/deposit', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ method: depMethod, amount: Number(depAmount), utrNumber: depUtr }),
                    });
                    notify(res.deposit.status === 'APPROVED' ? `₹${depAmount} credited!` : `Submitted (${res.deposit.id})`);
                    await Promise.all([loadAll(), loadWalletAndBids()]);
                  } catch (err) {
                    notify(err.message, true);
                  }
                }}
              >
                <select value={depMethod} onChange={(e) => setDepMethod(e.target.value)}>
                  <option value="UPI_AUTO">Auto UPI Intent (Instant)</option>
                  <option value="MANUAL_QR">Manual QR (12-digit UTR)</option>
                </select>
                <input type="number" min="500" value={depAmount} onChange={(e) => setDepAmount(e.target.value)} required />
                {depMethod === 'MANUAL_QR' && (
                  <input value={depUtr} onChange={(e) => setDepUtr(e.target.value)} maxLength={12} placeholder="12-Digit UTR" />
                )}
                <button className="btn-amber-pill full-width" type="submit">Deposit ₹{depAmount}</button>
              </form>
            </div>
            <div className="card">
              <h3>Withdraw Funds</h3>
              <form
                className="stack-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const res = await apiFetch('/api/v1/wallet/withdraw', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ method: wdMethod, amount: Number(wdAmount) }),
                    });
                    notify(`Withdrawal requested (${res.withdrawal.id})`);
                    await Promise.all([loadAll(), loadWalletAndBids()]);
                  } catch (err) {
                    notify(err.message, true);
                  }
                }}
              >
                <select value={wdMethod} onChange={(e) => setWdMethod(e.target.value)}>
                  <option value="UPI">Verified UPI ID</option>
                  <option value="BANK">Saved Bank Account</option>
                </select>
                <input type="number" min="500" value={wdAmount} onChange={(e) => setWdAmount(e.target.value)} required />
                <button className="btn-soft-pill full-width" type="submit">Withdraw ₹{wdAmount}</button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* Raised Center Home Bottom Nav */}
      <nav className="game-bottom-nav">
        <button className={`game-bnav-item ${bottomTab === 'BIDS' ? 'active' : ''}`} onClick={() => requireAuth(() => { setBottomTab('BIDS'); loadWalletAndBids(); })} type="button">
          <span>📋</span><small>My Bids</small>
        </button>
        <button className={`game-bnav-item ${bottomTab === 'PASSBOOK' ? 'active' : ''}`} onClick={() => requireAuth(() => { setBottomTab('PASSBOOK'); loadWalletAndBids(); })} type="button">
          <span>📖</span><small>Passbook</small>
        </button>
        <button className="game-bnav-home" onClick={() => setBottomTab('HOME')} type="button" aria-label="Home">
          🏠
        </button>
        <button className={`game-bnav-item ${bottomTab === 'FUNDS' ? 'active' : ''}`} onClick={() => requireAuth(() => { setBottomTab('FUNDS'); loadWalletAndBids(); })} type="button">
          <span>👛</span><small>Funds</small>
        </button>
        <button className="game-bnav-item" onClick={() => notify(`24/7 VIP Support: ${bootstrap?.settings?.whatsappSupport || '+91-98765-00777'}`)} type="button">
          <span>💬</span><small>Support</small>
        </button>
      </nav>

      {/* Info Modal */}
      {infoMarket && (
        <div className="modal">
          <div className="modal-backdrop" onClick={() => setInfoMarket(null)} />
          <div className="modal-sheet info-modal-sheet">
            <div className="sheet-handle" />
            <div className="modal-head" style={{ justifyContent: 'center', position: 'relative' }}>
              <h3 style={{ color: 'var(--amber)', fontWeight: 900 }}>{infoMarket.name}</h3>
              <button className="icon-close" style={{ position: 'absolute', right: 0 }} onClick={() => setInfoMarket(null)} type="button">&times;</button>
            </div>
            <div className="timing-box open">
              <div className="timing-box-head">{infoMarket.isSlot ? 'Draw Timing' : 'Open'}</div>
              <div className="timing-row"><span>Bid Last Time</span><strong>{infoMarket.openTime}</strong></div>
            </div>
            {!infoMarket.isSlot && infoMarket.closeTime && (
              <div className="timing-box close">
                <div className="timing-box-head">Close</div>
                <div className="timing-row"><span>Close Bid Last Time</span><strong>{infoMarket.closeTime}</strong></div>
              </div>
            )}
            <button className="btn-amber-pill full-width" onClick={() => setInfoMarket(null)} type="button">OK</button>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {authModal && (
        <div className="modal">
          <div className="modal-backdrop" onClick={() => setAuthModal(false)} />
          <div className="modal-sheet">
            <div className="modal-head">
              <h3>Player Login / Register</h3>
              <button className="icon-close" onClick={() => setAuthModal(false)} type="button">&times;</button>
            </div>
            <div className="modal-body">
              <div className="seg-group" style={{ width: '100%' }}>
                <button className={`seg-btn ${authTab === 'otp' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setAuthTab('otp')} type="button">OTP Login</button>
                <button className={`seg-btn ${authTab === 'login' ? 'active' : ''}`} style={{ flex: 1 }} onClick={() => setAuthTab('login')} type="button">MPIN Login</button>
              </div>
              {authTab === 'otp' ? (
                <form
                  className="stack-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setOtpLoading(true);
                    try {
                      if (!otpSent) {
                        const res = await apiFetch('/api/v1/auth/otp/send', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ mobile: otpMobile }),
                        });
                        setOtpSent(true);
                        setOtpIsExisting(res.isExisting);
                        notify(`OTP sent to +91-${res.mobile} via SMS`);
                      } else {
                        const res = await apiFetch('/api/v1/auth/otp/verify', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ mobile: otpMobile, otp: otpCode, username: otpName }),
                        });
                        setOtpSent(false);
                        setOtpCode('');
                        await handleAuthSuccess(res, res.isNewUser ? `Welcome ${res.user.username}! ₹500 Bonus added.` : `Welcome ${res.user.username}!`);
                      }
                    } catch (err) {
                      notify(err.message, true);
                    } finally {
                      setOtpLoading(false);
                    }
                  }}
                >
                  <input value={otpMobile} onChange={(e) => setOtpMobile(e.target.value)} maxLength={10} placeholder="10-Digit Mobile" disabled={otpSent} required />
                  {otpSent && (
                    <>
                      <input value={otpCode} onChange={(e) => setOtpCode(e.target.value)} maxLength={6} placeholder="6-Digit SMS OTP" required />
                      {!otpIsExisting && <input value={otpName} onChange={(e) => setOtpName(e.target.value)} placeholder="Your Name (Optional)" />}
                    </>
                  )}
                  <button className="btn-amber-pill full-width" disabled={otpLoading} type="submit">
                    {otpLoading ? 'Please wait...' : otpSent ? 'Verify OTP & Login' : 'Send OTP via SMS'}
                  </button>
                  {otpSent && (
                    <button className="btn-soft-pill full-width" onClick={() => { setOtpSent(false); setOtpCode(''); }} type="button">
                      Change Mobile
                    </button>
                  )}
                </form>
              ) : (
                <form
                  className="stack-form"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      const res = await apiFetch('/api/v1/auth/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ mobile: loginMobile, mpin: loginMpin }),
                      });
                      await handleAuthSuccess(res, `Welcome ${res.user.username}!`);
                    } catch (err) {
                      notify(err.message, true);
                    }
                  }}
                >
                  <input value={loginMobile} onChange={(e) => setLoginMobile(e.target.value)} maxLength={10} placeholder="Mobile" required />
                  <input type="password" value={loginMpin} onChange={(e) => setLoginMpin(e.target.value)} maxLength={4} placeholder="MPIN" required />
                  <button className="btn-amber-pill full-width" type="submit">Login</button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3-Tap Play Modal */}
      {playModal && (
        <div className="modal">
          <div className="modal-backdrop" onClick={() => setPlayModal(false)} />
          <div className="modal-sheet">
            <div className="modal-head">
              <h3>Place Bet ({markets.find((m) => m.slug === playMarket)?.name || playMarket})</h3>
              <button className="icon-close" onClick={() => setPlayModal(false)} type="button">&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <select value={playSession} onChange={(e) => setPlaySession(e.target.value)}>
                  <option value="OPEN">OPEN</option>
                  <option value="CLOSE">CLOSE</option>
                </select>
                <select value={playBetType} onChange={(e) => setPlayBetType(e.target.value)}>
                  <option value="SINGLE_DIGIT">Single Digit (9.5x)</option>
                  <option value="JODI">Jodi Digit (95x)</option>
                  <option value="RED_BRACKET">Red Bracket (95x)</option>
                  <option value="SP">Single Panna (140x)</option>
                  <option value="DP">Double Panna (280x)</option>
                  <option value="TP">Triple Panna (700x)</option>
                  <option value="HALF_SANGAM">Half Sangam (1000x)</option>
                  <option value="FULL_SANGAM">Full Sangam (10000x)</option>
                </select>
              </div>
              <input value={playPick} onChange={(e) => setPlayPick(e.target.value)} placeholder="Enter number / panna" />
              {pannaSuggestions.length > 0 && (
                <div className="chip-row">
                  {pannaSuggestions.map((m) => (
                    <button key={m.panna} className="pick-chip" onClick={() => setPlayPick(m.panna)} type="button">{m.panna}</button>
                  ))}
                </div>
              )}
              <div className="stake-chips">
                {[10, 50, 100, 500, 1000].map((s) => (
                  <button key={s} className={`chip-btn ${Number(playStake) === s ? 'active' : ''}`} onClick={() => setPlayStake(s)} type="button">₹{s}</button>
                ))}
              </div>
              <input type="number" min={10} max={10000} value={playStake} onChange={(e) => setPlayStake(e.target.value)} placeholder="Custom stake (₹)" />
              <div className="bet-summary">
                <div><span>Stake</span><strong>₹{Number(playStake) || 0}</strong></div>
                <div>
                  <span>Potential Win</span>
                  <strong>
                    ₹{Math.round(
                      ((Number(playStake) || 0) * (bootstrap?.gameRates?.[playBetType]?.winUnit || 95)) /
                        (bootstrap?.gameRates?.[playBetType]?.stakeUnit || 10)
                    ).toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
              <button
                className="btn-amber-pill full-width"
                onClick={async () => {
                  try {
                    const res = await apiFetch('/api/v1/bets', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ marketSlug: playMarket, session: playSession, betType: playBetType, picks: [playPick.trim()], stake: Number(playStake) }),
                    });
                    setPlayModal(false);
                    await Promise.all([loadAll(), loadWalletAndBids()]);
                    notify(`Bet placed! Total ₹${res.totalStake}`);
                  } catch (err) {
                    notify(err.message, true);
                  }
                }}
                type="button"
              >
                Confirm &amp; Place Bet (₹{playStake})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

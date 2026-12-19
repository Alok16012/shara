'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

const FAQS = [
  {
    q: 'What is Sara777 and what does it provide for Satta Matka players?',
    a: 'Sara777-Model provides live Matka market schedules, instant Open/Close result updates, historical Jodi & Pana charts, Starline & Jackpot draws, and a 220-panna verified betting & settlement engine.',
  },
  {
    q: 'How does the system verify a Satta Matka result before publishing?',
    a: 'Every result is validated against the 220-panna master table (120 SP, 90 DP, 10 TP) with automatic Ank & Jodi preview and atomic two-phase settlement.',
  },
  {
    q: 'What is the difference between a Jodi Chart and a Pana Chart?',
    a: 'A Jodi Chart shows the 2-digit Open+Close Ank combination per day, while a Pana Chart displays the vertical 3-digit Open Panna, center Jodi, and 3-digit Close Panna.',
  },
  {
    q: 'How do Auto UPI and Manual QR deposits work?',
    a: 'Auto UPI Intent credits your deposit balance immediately on confirmation. Manual QR deposits require transferring to the active Admin UPI ID and submitting the 12-digit UTR number for verification.',
  },
  {
    q: 'Can an incorrect result declaration be rolled back?',
    a: 'Yes. Super Admin can trigger Revert Session Result in /admin, which reverses WIN credits, resets affected bids to PENDING, and logs the action in the immutable audit log.',
  },
];

const GAME_RATE_CARDS = [
  { name: 'SINGLE DIGIT', rate: '₹1 KA ₹9.5' },
  { name: 'JODI DIGIT', rate: '₹1 KA ₹95' },
  { name: 'SINGLE PANA', rate: '₹1 KA ₹150' },
  { name: 'DOUBLE PANA', rate: '₹1 KA ₹300' },
  { name: 'TRIPLE PANA', rate: '₹1 KA ₹900' },
  { name: 'RED BRACKETS', rate: '₹1 KA ₹95' },
  { name: 'HALF SANGAM A', rate: '₹1 KA ₹1000' },
  { name: 'HALF SANGAM B', rate: '₹1 KA ₹1000' },
  { name: 'FULL SANGAM DIGITS', rate: '₹1 KA ₹10000' },
];

import { SaraLogoSvg } from './components/Logo';

export default function HomePage() {
  const [token, setToken] = useState('');
  const [bootstrap, setBootstrap] = useState(null);
  const [markets, setMarkets] = useState([]);
  const [starline, setStarline] = useState([]);
  const [jackpot, setJackpot] = useState([]);
  const [view, setView] = useState('home'); // 'home' | 'charts' | 'chart-detail' | 'wallet'
  const [dark, setDark] = useState(false);
  const [clock, setClock] = useState('--:--:--');
  const [toast, setToast] = useState(null);
  const [openFaq, setOpenFaq] = useState({});

  // Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Charts
  const [chartSlug, setChartSlug] = useState('kalyan');
  const [chartMode, setChartMode] = useState('jodi');
  const [chartWeeks, setChartWeeks] = useState([]);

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
  const [pendingPlaySlug, setPendingPlaySlug] = useState(null);
  const [apkModal, setApkModal] = useState(false);
  const [legalModal, setLegalModal] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [infoMarket, setInfoMarket] = useState(null);
  const [showFloatingBar, setShowFloatingBar] = useState(false);

  // Play Modal
  const [playModal, setPlayModal] = useState(false);
  const [playMarket, setPlayMarket] = useState('kalyan');
  const [playSession, setPlaySession] = useState('OPEN');
  const [playBetType, setPlayBetType] = useState('SINGLE_DIGIT');
  const [playPick, setPlayPick] = useState('');
  const [playStake, setPlayStake] = useState(100);
  const [pannaSuggestions, setPannaSuggestions] = useState([]);
  const [helperTool, setHelperTool] = useState('NONE');
  const [helperInput, setHelperInput] = useState('');
  const [generatedPicks, setGeneratedPicks] = useState([]);

  // Wallet & Bids
  const [walletData, setWalletData] = useState(null);
  const [myBids, setMyBids] = useState([]);
  const [bidsFilter, setBidsFilter] = useState('ALL');
  const [depMethod, setDepMethod] = useState('UPI_AUTO');
  const [depAmount, setDepAmount] = useState(1000);
  const [depUtr, setDepUtr] = useState('');
  const [wdMethod, setWdMethod] = useState('UPI');
  const [wdAmount, setWdAmount] = useState(500);
  const [accUpi, setAccUpi] = useState('');
  const [accNo, setAccNo] = useState('');

  const notify = useCallback((msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const apiFetch = useCallback(
    async (url, options = {}, overrideToken) => {
      const activeTok = overrideToken !== undefined ? overrideToken : token;
      const headers = { ...(options.headers || {}) };
      if (activeTok) headers['x-player-token'] = activeTok;
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      return data;
    },
    [token]
  );

  const [adminState, setAdminState] = useState(null);
  // WhatsApp support link: the number the admin saved in Settings > Contact.
  const waDigits = (() => {
    const d = String(adminState?.settings?.contact?.whatsapp || '').replace(/\D/g, '');
    const n = d.length === 10 ? `91${d}` : d;
    return n.length < 11 || n === '919876543210' ? '918442017014' : n;
  })();
  const waHref = `https://wa.me/${waDigits}`;

  const loadAll = useCallback(
    async (overrideTok) => {
      const [b, m, sl, jp, cloud] = await Promise.all([
        apiFetch('/api/v1/bootstrap', {}, overrideTok),
        apiFetch('/api/v1/markets', {}, overrideTok),
        apiFetch('/api/v1/starline', {}, overrideTok),
        apiFetch('/api/v1/jackpot', {}, overrideTok),
        fetch('/api/state', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
      ]);

      const ws = cloud?.ok && cloud?.state ? cloud.state : null;
      setAdminState(ws);

      const normName = (s) => String(s || '').toUpperCase().replace(/MEIN/g, 'MAIN').replace(/\s+/g, ' ').trim();
      const pDigit = (p) => (p && /^\d{3}$/.test(p) ? String((Number(p[0]) + Number(p[1]) + Number(p[2])) % 10) : '*');
      const now = new Date();
      if (now.getHours() < 8) now.setDate(now.getDate() - 1);
      const dayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

      let nextMarkets = m.markets;
      let nextStarline = sl.slots;
      let nextJackpot = jp.slots;

      if (ws?.games && ws?.results) {
        const resByGame = new Map();
        for (const r of ws.results) {
          if (r.date === dayKey) resByGame.set(r.gameId, r);
        }
        const fmt12 = (hhmm) => {
          const [hStr, mStr] = String(hhmm || '00:00').split(':');
          const h = Number(hStr);
          const ampm = h >= 12 ? 'PM' : 'AM';
          return `${String(h % 12 || 12).padStart(2, '0')}:${mStr || '00'} ${ampm}`;
        };
        const toMins = (hhmm) => {
          const [h, m2] = String(hhmm || '00:00').split(':').map(Number);
          return h * 60 + (m2 || 0);
        };
        const nowCur = new Date();
        const curMin = nowCur.getHours() * 60 + nowCur.getMinutes();

        nextMarkets = [...ws.games]
          .filter((g) => g.cat === 'main' && g.active)
          .sort((a, b) => (a.position ?? 9999) - (b.position ?? 9999) || a.id - b.id)
          .map((g) => {
            const existing = m.markets.find((mk) => normName(mk.name) === normName(g.name));
            const slug = existing?.slug || g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            const r = resByGame.get(g.id);
            const openPana = r?.openPana || '***';
            const closePana = r?.closePana || '***';
            const jodi = r?.openPana ? `${pDigit(r.openPana)}${r.closePana ? pDigit(r.closePana) : '*'}` : '**';
            const openOk = !r?.openPana && curMin < toMins(g.open);
            const closeOk = !r?.closePana && curMin < toMins(g.close);
            const windowState = openOk ? 'OPEN_RUNNING' : closeOk ? 'OPEN_CLOSED' : 'MARKET_CLOSED';
            return {
              id: g.id,
              slug,
              name: g.name,
              openTime: fmt12(g.open),
              closeTime: fmt12(g.close),
              openPanna: openPana,
              closePanna: closePana,
              jodi,
              windowState,
              category: existing?.category || (toMins(g.open) < 720 ? 'MORNING' : toMins(g.open) < 1020 ? 'DAY' : 'NIGHT'),
            };
          });
        const toMins12 = (tStr) => {
          const m12 = String(tStr || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
          if (!m12) return 0;
          let h = Number(m12[1]) % 12;
          if (m12[3].toUpperCase() === 'PM') h += 12;
          return h * 60 + Number(m12[2]);
        };

        nextStarline = [...ws.games]
          .filter((g) => g.cat === 'starline' && g.active)
          .sort((a, b) => (a.position ?? 9999) - (b.position ?? 9999) || a.id - b.id)
          .map((g) => {
            const r = resByGame.get(g.id);
            const past = curMin >= toMins(g.close);
            return {
              id: g.id,
              time: g.name || fmt12(g.close),
              panna: r?.openPana || '***',
              digit: r?.openPana ? pDigit(r.openPana) : '*',
              status: r?.openPana ? 'DECLARED' : past ? 'CLOSED' : 'LIVE',
            };
          });
        nextJackpot = [...ws.games]
          .filter((g) => g.cat === 'gali' && g.active)
          .sort((a, b) => (a.position ?? 9999) - (b.position ?? 9999) || a.id - b.id)
          .map((g) => {
            const r = resByGame.get(g.id);
            const past = curMin >= toMins(g.close);
            return {
              id: g.id,
              time: g.name || fmt12(g.close),
              jodi: r?.openPana ? `${r.openPana}-${pDigit(r.openPana)}` : '***-*',
              status: r?.openPana ? 'DECLARED' : past ? 'CLOSED' : 'LIVE',
            };
          });
      }

      setBootstrap(b);
      setMarkets(nextMarkets);
      setStarline(nextStarline);
      setJackpot(nextJackpot);
    },
    [apiFetch]
  );

  useEffect(() => {
    const saved = localStorage.getItem('sara_player_token') || '';
    setToken(saved);
    loadAll(saved);
    const t = setInterval(() => setClock(new Date().toLocaleTimeString('en-IN')), 1000);
    setClock(new Date().toLocaleTimeString('en-IN'));
    const onScroll = () => setShowFloatingBar(window.scrollY > 280);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearInterval(t);
      window.removeEventListener('scroll', onScroll);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    document.body.classList.toggle('dark', dark);
  }, [dark]);

  const loadChartDetail = useCallback(
    async (slug, mode) => {
      setChartSlug(slug);
      setChartMode(mode);
      if (mode !== 'starline' && mode !== 'jackpot') {
        const [d, cloud] = await Promise.all([
          apiFetch(`/api/v1/charts/${encodeURIComponent(slug)}`).catch(() => ({ weeks: [] })),
          adminState ? Promise.resolve({ ok: true, state: adminState }) : fetch('/api/state', { cache: 'no-store' }).then((r) => r.json()).catch(() => null),
        ]);
        let weeks = d.weeks || [];
        const ws = cloud?.ok && cloud?.state ? cloud.state : null;
        const mkt = markets.find((m) => m.slug === slug);
        if (ws?.games && ws?.results && mkt) {
          const normName = (s) => String(s || '').toUpperCase().replace(/MEIN/g, 'MAIN').replace(/\s+/g, ' ').trim();
          const pDigit = (p) => (p && /^\d{3}$/.test(p) ? String((Number(p[0]) + Number(p[1]) + Number(p[2])) % 10) : '*');
          const g = ws.games.find((x) => x.cat === 'main' && normName(x.name) === normName(mkt.name));
          if (g) {
            const gameResults = ws.results.filter((r) => r.gameId === g.id && (r.openPana || r.closePana || r.jodi));
            if (gameResults.length > 0) {
              const weekMap = new Map();
              const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
              for (const r of gameResults) {
                const dt = new Date(`${r.date}T00:00:00`);
                const dow = (dt.getDay() + 6) % 7; // 0=Mon..6=Sun
                const mon = new Date(dt); mon.setDate(dt.getDate() - dow);
                const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
                const fmt = (x) => `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}`;
                const key = `${mon.toISOString().slice(0, 10)}`;
                if (!weekMap.has(key)) {
                  weekMap.set(key, {
                    weekRange: `${fmt(mon)} to ${fmt(sun)}`,
                    entries: dayNames.map((day) => ({ day, openPanna: '***', jodi: '**', closePanna: '***', isRed: false })),
                  });
                }
                const jodi = r.openPana ? `${pDigit(r.openPana)}${r.closePana ? pDigit(r.closePana) : '*'}` : (r.jodi || '**');
                weekMap.get(key).entries[dow] = {
                  day: dayNames[dow],
                  openPanna: r.openPana || '***',
                  jodi,
                  closePanna: r.closePana || '***',
                  isRed: jodi.length === 2 && jodi[0] === jodi[1],
                };
              }
              const adminWeeks = Array.from(weekMap.entries())
                .sort((a, b) => b[0].localeCompare(a[0]))
                .map(([, v]) => v);
              // Compare weeks by their Monday date: chart labels use " - ", admin labels use " to ".
              const monKey = (wr) => { const m = String(wr || '').match(/^(\d{2})\/(\d{2})\/(\d{4})/); return m ? `${m[3]}${m[2]}${m[1]}` : wr; };
              const adminKeys = new Set(adminWeeks.map((aw) => monKey(aw.weekRange)));
              weeks = [...adminWeeks, ...weeks.filter((w) => !adminKeys.has(monKey(w.weekRange)))];
            }
          }
        }
        const parseMon = (wr) => {
          const m = String(wr || '').match(/^(\d{2})\/(\d{2})\/(\d{4})/);
          return m ? new Date(`${m[3]}-${m[2]}-${m[1]}T00:00:00`) : null;
        };
        const fmtD = (x) => `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}`;
        const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const nowDt = new Date();
        const curDow = (nowDt.getDay() + 6) % 7;
        const curMon = new Date(nowDt); curMon.setHours(0, 0, 0, 0); curMon.setDate(nowDt.getDate() - curDow);
        const parsedMons = weeks.map((w) => parseMon(w.weekRange)).filter(Boolean);
        if (parsedMons.length > 0) {
          const minTime = Math.min(...parsedMons.map((d) => d.getTime()));
          const maxTime = Math.max(curMon.getTime(), ...parsedMons.map((d) => d.getTime()));
          // Key by Monday date so "dd/mm/yyyy - …" and "dd/mm/yyyy to …" count as the same week.
          const dayKey = (d) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
          const existingKeys = new Set(parsedMons.map(dayKey));
          for (let t = minTime; t <= maxTime; t += 7 * 86400000) {
            const mon = new Date(t);
            const sun = new Date(t + 6 * 86400000);
            const wr = `${fmtD(mon)} to ${fmtD(sun)}`;
            if (!existingKeys.has(dayKey(mon))) {
              weeks.push({
                weekRange: wr,
                entries: dayNames.map((day) => ({ day, openPanna: '***', jodi: '**', closePanna: '***', isRed: false })),
              });
              existingKeys.add(dayKey(mon));
            }
          }
        }
        const weekSortKey = (wr) => {
          const m = String(wr || '').match(/^(\d{2})\/(\d{2})\/(\d{4})/);
          return m ? `${m[3]}${m[2]}${m[1]}` : '';
        };
        weeks = [...weeks].sort((a, b) => weekSortKey(b.weekRange).localeCompare(weekSortKey(a.weekRange)));
        if (weeks.length === 0) {
          const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
          const fmt = (x) => `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}/${x.getFullYear()}`;
          for (let w = 0; w < 4; w++) {
            const dt = new Date();
            dt.setDate(dt.getDate() - w * 7);
            const dow = (dt.getDay() + 6) % 7;
            const mon = new Date(dt); mon.setDate(dt.getDate() - dow);
            const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
            weeks.push({
              weekRange: `${fmt(mon)} to ${fmt(sun)}`,
              entries: dayNames.map((day) => ({ day, openPanna: '***', jodi: '**', closePanna: '***', isRed: false })),
            });
          }
        }
        setChartWeeks(weeks);
      }
      setView('chart-detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [apiFetch, adminState, markets]
  );

  const refreshWallet = useCallback(
    async (overrideTok) => {
      try {
        const [w, b] = await Promise.all([
          apiFetch('/api/v1/wallet', {}, overrideTok),
          apiFetch('/api/v1/bets', {}, overrideTok),
        ]);
        setWalletData(w);
        setMyBids(b.bets);
        setAccUpi(w.user?.bank?.upiId || '');
        setAccNo(w.user?.bank?.accountNo || '');
      } catch (err) {
        notify(err.message, true);
      }
    },
    [apiFetch, notify]
  );

  const openPlay = () => {
    window.location.href = '/play';
  };

  const handleAuthSuccess = async (res, msg) => {
    setToken(res.token);
    localStorage.setItem('sara_player_token', res.token);
    setAuthModal(false);
    await loadAll(res.token);
    notify(msg);
    if (pendingPlaySlug) {
      const slug = pendingPlaySlug;
      setPendingPlaySlug(null);
      setPlayMarket(slug);
      setPlayModal(true);
    }
  };

  useEffect(() => {
    if (!['SP', 'DP', 'TP'].includes(playBetType)) {
      setPannaSuggestions([]);
      return;
    }
    apiFetch(`/api/v1/pannas/suggest?type=${playBetType}&q=${encodeURIComponent(playPick)}`)
      .then((d) => setPannaSuggestions(d.matches.slice(0, 10)))
      .catch(() => {});
  }, [playBetType, playPick, apiFetch]);

  const filteredMarkets = markets.filter((m) => {
    if (catFilter !== 'ALL' && m.category !== catFilter) return false;
    if (statusFilter !== 'ALL' && m.windowState !== statusFilter) return false;
    if (search && !m.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const activeRate = bootstrap?.gameRates?.[playBetType] || { stakeUnit: 10, winUnit: 95 };
  const pickCount = generatedPicks.length > 0 ? generatedPicks.length : 1;
  const totalDeduction = (Number(playStake) || 0) * pickCount;
  const potentialWin = Math.round(((Number(playStake) || 0) * activeRate.winUnit) / activeRate.stakeUnit);

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              className="hamburger-btn"
              onClick={() => setMobileMenu((m) => !m)}
              type="button"
              aria-label="Open menu"
            >
              ☰
            </button>
            <a
              href="#top"
              className="brand"
              onClick={(e) => {
                e.preventDefault();
                setView('home');
                setMobileMenu(false);
              }}
            >
              <SaraLogoSvg width={72} />
            </a>
          </div>

          <nav className="main-nav">
            <button className={`nav-item ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')} type="button">
              Home
            </button>
            <button
              className={`nav-item ${view === 'charts' || view === 'chart-detail' ? 'active' : ''}`}
              onClick={() => setView('charts')}
              type="button"
            >
              Charts
            </button>

            <div className="nav-dropdown">
              <button className="nav-item" type="button">Jodi Charts</button>
              <div className="dropdown-menu">
                {markets.map((m) => (
                  <button key={m.slug} className="dd-link" onClick={() => loadChartDetail(m.slug, 'jodi')} type="button">
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="nav-dropdown">
              <button className="nav-item" type="button">Pana Charts</button>
              <div className="dropdown-menu">
                {markets.map((m) => (
                  <button key={m.slug} className="dd-link" onClick={() => loadChartDetail(m.slug, 'panel')} type="button">
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="nav-dropdown">
              <button className="nav-item" type="button">King Starline Charts</button>
              <div className="dropdown-menu">
                <button className="dd-link" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">
                  ALL KING STARLINE
                </button>
                {starline.map((s) => (
                  <button key={s.time} className="dd-link" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">
                    {s.time}
                  </button>
                ))}
              </div>
            </div>

            <Link className="nav-item" href="/play" style={{ textDecoration: 'none' }}>
              Play Game
            </Link>
          </nav>

          <div className="topbar-actions">
            <span className="desktop-only-auth">
              {bootstrap?.user && bootstrap?.wallet ? (
                <button
                  className="wallet-pill"
                  onClick={() => {
                    setView('wallet');
                    refreshWallet();
                  }}
                  type="button"
                >
                  <span>{bootstrap.user.username.split(' ')[0]}</span>
                  <strong>₹{bootstrap.wallet.totalBalance.toLocaleString('en-IN')}</strong>
                  <span className="plus-dot">+</span>
                </button>
              ) : (
                <button className="btn-amber-pill" onClick={() => { window.location.href = '/play'; }} type="button">
                  Login / Register
                </button>
              )}
            </span>
            <button className="icon-circle" onClick={() => setDark((d) => !d)} type="button" title="Toggle Dark/Light Mode">
              {dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
        {mobileMenu && (
          <div className="mobile-drawer">
            <button className="drawer-link" onClick={() => { setView('home'); setMobileMenu(false); }} type="button">Home</button>
            <button className="drawer-link" onClick={() => { setView('charts'); setMobileMenu(false); }} type="button">All Charts</button>
            <button className="drawer-link" onClick={() => { loadChartDetail('kalyan', 'jodi'); setMobileMenu(false); }} type="button">Kalyan Jodi Chart</button>
            <button className="drawer-link" onClick={() => { loadChartDetail('kalyan', 'panel'); setMobileMenu(false); }} type="button">Kalyan Pana Chart</button>
            <button className="drawer-link" onClick={() => { loadChartDetail(chartSlug, 'starline'); setMobileMenu(false); }} type="button">King Starline Charts</button>
            <Link className="drawer-link" href="/play" onClick={() => setMobileMenu(false)}>🎮 Play Game (/play)</Link>
            {bootstrap?.user && bootstrap?.wallet ? (
              <button className="btn-amber-pill full-width" onClick={() => { setView('wallet'); refreshWallet(); setMobileMenu(false); }} type="button">
                {bootstrap.user.username} · ₹{bootstrap.wallet.totalBalance.toLocaleString('en-IN')}
              </button>
            ) : (
              <button className="btn-amber-pill full-width" onClick={() => { setMobileMenu(false); window.location.href = '/play'; }} type="button">
                Login / Register
              </button>
            )}
          </div>
        )}
      </header>

      {toast && (
        <div className="toast" style={{ borderColor: toast.isError ? '#dc2626' : '#f59e0b' }}>
          {toast.msg}
        </div>
      )}

      <main id="top" className="main-shell">
        {view === 'home' && (
          <section className="view-section active">
            <div className="hero-wrap">
              <div className="container hero-grid">
                <div className="hero-copy-center">
                  <div className="welcome-line"><span />WELCOME TO<span /></div>
                  <h1 className="hero-title">SARA777</h1>
                  <p className="hero-sub">Play Big. <span>Win Big.</span></p>
                  <p className="hero-hindi">नए आरंभ में आपका स्वागत है ✨</p>
                  <div className="hero-cta-row desktop-only-cta">
                    <a className="btn-amber-pill" href="/sara777.apk" download="SARA777.apk" onClick={() => notify('Downloading SARA777.apk...')}>
                      🤖 DOWNLOAD APP
                    </a>
                    <button className="btn-soft-pill" onClick={() => openPlay('kalyan')} type="button">
                      ▶ PLAY NOW (3-TAP)
                    </button>
                  </div>
                </div>
                <div className="namaste-card">
                  <div className="namaste-badge">🙏</div>
                  <strong>Trusted Live Matka Portal</strong>
                  <p>220-Panna Verified Engine · Instant Auto-UPI · 5s Settlement</p>
                  <div className="clock-chip"><span className="live-dot" /> IST {clock}</div>
                </div>
              </div>
              <div className="container mobile-download-wrap">
                <a className="btn-amber-pill full-width download-app-btn" href="/sara777.apk" download="SARA777.apk" onClick={() => notify('Downloading SARA777.apk...')}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85-.29-.15-.65-.06-.83.22l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67c-.19-.29-.55-.38-.84-.22-.3.16-.42.54-.26.85l1.84 3.18C4.88 10.67 3.84 12.23 3.55 14h16.9c-.29-1.77-1.33-3.33-2.85-4.52zM9 12.5c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm6 0c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zM5 15v5c0 .55.45 1 1 1h1v2.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V21h4v2.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V21h1c.55 0 1-.45 1-1v-5H5z"/>
                  </svg>
                  DOWNLOAD APP
                </a>
              </div>
              <div className="hero-gold-line" />
            </div>

            <div className="container section-stack">
              <div className="trust-grid">
                <div className="trust-card"><div className="trust-icon">☆</div><strong>5 Star</strong><span>Rated</span></div>
                <div className="trust-card"><div className="trust-icon">▭</div><strong>Fast</strong><span>Withdrawal</span></div>
                <div className="trust-card"><div className="trust-icon">🎧</div><strong>24/7 Live</strong><span>Help</span></div>
                <div className="trust-card"><div className="trust-icon">🛡</div><strong>100% Safe</strong><span>&amp; Secure</span></div>
              </div>

              <div className="contact-strip">
                <a href="tel:+919876500777" className="contact-btn call">📞 CALL NOW</a>
                <a className="contact-btn wa" href={waHref} target="_blank" rel="noopener noreferrer">
                  💬 WHATSAPP
                </a>
              </div>

              <div className="centered-head">
                <span className="amber-pill-badge winners-full-pill">🏆 Winners 🏆</span>
                <h2>• Today&apos;s Top Winners •</h2>
              </div>
              <div className="winners-marquee-wrap">
                <div className="winners-marquee-track">
                  {[
                    ['1', 'Ashish Tripathi', '₹99,123'],
                    ['2', 'Bikash Deka', '₹94,424'],
                    ['3', 'Siddharth Nanda', '₹93,500'],
                    ['4', 'Raghavan Iyengar', '₹91,579'],
                    ['5', 'Bhaskar Gogoi', '₹87,942'],
                    ['6', 'Sundaram Iyer', '₹80,981'],
                    ['1', 'Ashish Tripathi', '₹99,123'],
                    ['2', 'Bikash Deka', '₹94,424'],
                    ['3', 'Siddharth Nanda', '₹93,500'],
                    ['4', 'Raghavan Iyengar', '₹91,579'],
                    ['5', 'Bhaskar Gogoi', '₹87,942'],
                    ['6', 'Sundaram Iyer', '₹80,981'],
                  ].map(([rank, name, amt], idx) => (
                    <div key={`${rank}-${idx}`} className="winner-card">
                      <span>👑 {rank}</span>
                      <strong>{name}</strong>
                      <b>{amt}</b>
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Markets */}
              <div className="centered-head">
                <span className="amber-pill-badge">★ Live Markets ★</span>
              </div>
              <div className="filter-bar">
                <input value={search} onChange={(e) => setSearch(e.target.value)} type="search" placeholder="Search market..." />
                <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                  <option value="ALL">All Markets</option>
                  <option value="DAY">Day Markets</option>
                  <option value="NIGHT">Night Markets</option>
                </select>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="ALL">All Statuses</option>
                  <option value="OPEN_RUNNING">Running for open</option>
                  <option value="OPEN_CLOSED">Running for close</option>
                  <option value="MARKET_CLOSED">Closed</option>
                </select>
              </div>

              <div className="sara-cards-grid">
                {filteredMarkets.map((m) => {
                  const canPlay = m.windowState !== 'MARKET_CLOSED';
                  return (
                    <article key={m.slug} className="sara-card">
                      <div className="sara-card-top">
                        <div>
                          <div className="sara-name">
                            {m.name}{' '}
                            <button
                              className="info-icon-btn"
                              onClick={() => setInfoMarket(m)}
                              type="button"
                              title="View Bid & Result Timings"
                              aria-label={`View timings for ${m.name}`}
                            >
                              ⓘ
                            </button>
                          </div>
                          <div className="sara-result">{m.openPanna}-{m.jodi}-{m.closePanna}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className={`sara-status ${m.windowState === 'OPEN_CLOSED' ? 'close' : m.windowState === 'MARKET_CLOSED' ? 'closed' : ''}`}>
                            {m.windowState === 'OPEN_RUNNING' ? 'Running for open' : m.windowState === 'OPEN_CLOSED' ? 'Running for close' : 'Closed'}
                          </div>
                          <button className="play-pill" disabled={!canPlay} onClick={() => openPlay(m.slug)} type="button">
                            ▶ {canPlay ? 'Play' : 'Closed'}
                          </button>
                        </div>
                      </div>
                      <div className="sara-card-bottom">
                        <button className="chart-pill-btn" onClick={() => loadChartDetail(m.slug, 'jodi')} type="button">Jodi Chart</button>
                        <button className="chart-pill-btn" onClick={() => loadChartDetail(m.slug, 'panel')} type="button">Pana Chart</button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="centered-head"><span className="amber-pill-badge">☆ Starline Games ☆</span></div>
              <div className="sara-cards-grid">
                {starline.map((s) => {
                  const isClosed = s.status === 'DECLARED' || s.status === 'CLOSED';
                  return (
                    <div key={s.time} className="sara-card">
                      <div className="sara-card-top">
                        <div>
                          <div className="sara-name">
                            {s.time}{' '}
                            <button
                              className="info-icon-btn"
                              onClick={() =>
                                setInfoMarket({
                                  name: `STARLINE ${s.time}`,
                                  openTime: s.time,
                                  closeTime: null,
                                  windowState: isClosed ? 'MARKET_CLOSED' : 'OPEN_RUNNING',
                                  isSlot: true,
                                })
                              }
                              type="button"
                              title="View Bid & Result Timings"
                            >
                              ⓘ
                            </button>
                          </div>
                          <div className="sara-result">{s.panna}-{s.digit}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className={`sara-status ${isClosed ? 'closed' : ''}`}>
                            {s.status === 'DECLARED' ? 'Declared' : s.status === 'CLOSED' ? 'Closed' : 'Running for open'}
                          </div>
                          <button className="play-pill" disabled={isClosed} onClick={() => openPlay('kalyan')} type="button">
                            ▶ {isClosed ? 'Closed' : 'Play'}
                          </button>
                        </div>
                      </div>
                      <div className="sara-card-bottom">
                        <button className="chart-pill-btn" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">Starline Chart</button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="centered-head"><span className="amber-pill-badge">777 Jackpot Games 777</span></div>
              <div className="sara-cards-grid">
                {jackpot.map((j) => {
                  const isClosed = j.status === 'DECLARED' || j.status === 'CLOSED';
                  return (
                    <div key={j.time} className="sara-card">
                      <div className="sara-card-top">
                        <div>
                          <div className="sara-name">
                            {j.time}{' '}
                            <button
                              className="info-icon-btn"
                              onClick={() =>
                                setInfoMarket({
                                  name: `JACKPOT ${j.time}`,
                                  openTime: j.time,
                                  closeTime: null,
                                  windowState: isClosed ? 'MARKET_CLOSED' : 'OPEN_RUNNING',
                                  isSlot: true,
                                })
                              }
                              type="button"
                              title="View Bid & Result Timings"
                            >
                              ⓘ
                            </button>
                          </div>
                          <div className="sara-result">{j.jodi}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div className={`sara-status ${isClosed ? 'closed' : ''}`}>
                            {j.status === 'DECLARED' ? 'Declared' : j.status === 'CLOSED' ? 'Closed' : 'Running for open'}
                          </div>
                          <button className="play-pill" disabled={isClosed} onClick={() => openPlay('kalyan')} type="button">
                            ▶ {isClosed ? 'Closed' : 'Play'}
                          </button>
                        </div>
                      </div>
                      <div className="sara-card-bottom">
                        <button className="chart-pill-btn" onClick={() => loadChartDetail(chartSlug, 'jackpot')} type="button">Jackpot Chart</button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="centered-head">
                <span className="amber-pill-badge winners-full-pill">₹ Games Rates ₹</span>
              </div>
              <div className="rates-grid desktop-rates">
                {GAME_RATE_CARDS.map((c) => (
                  <div key={c.name} className="rate-card">
                    <div className="rate-inf">∞</div>
                    <strong>{c.name}</strong>
                    <span className="rate-pill">{c.rate}</span>
                  </div>
                ))}
              </div>
              <div className="rates-table-card mobile-rates">
                <table className="rates-table">
                  <thead>
                    <tr>
                      <th>GAME</th>
                      <th style={{ textAlign: 'right' }}>RATE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {GAME_RATE_CARDS.map((c) => (
                      <tr key={c.name}>
                        <td><strong>{c.name}</strong></td>
                        <td style={{ textAlign: 'right' }}>
                          <span className="rate-pill">{c.rate}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="timetable-card">
                <div className="timetable-title">✦ TIME TABLE ✦</div>
                <table className="timetable-table">
                  <thead>
                    <tr>
                      <th>MARKET</th>
                      <th className="col-open">OPEN</th>
                      <th className="col-close">CLOSE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {markets.map((m) => (
                      <tr key={m.slug}>
                        <td><strong>{m.name}</strong></td>
                        <td className="col-open">{m.openTime}</td>
                        <td className="col-close">{m.closeTime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="faq-section">
                <h2 className="faq-title">Frequently Asked Questions</h2>
                <div className="faq-list">
                  {FAQS.map((f, i) => (
                    <div key={i} className="faq-item">
                      <button className="faq-q" onClick={() => setOpenFaq((p) => ({ ...p, [i]: !p[i] }))} type="button">
                        {f.q}<span>{openFaq[i] ? '−' : '+'}</span>
                      </button>
                      {openFaq[i] && <div className="faq-a">{f.a}</div>}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="records-title">Satta Matka Records</h2>
                <div className="records-grid">
                  <div className="rec-col"><div className="rec-head">Jodi Charts</div><div className="rec-list">{markets.map((m) => <button key={m.slug} className="rec-item" onClick={() => loadChartDetail(m.slug, 'jodi')} type="button">{m.name}</button>)}</div></div>
                  <div className="rec-col"><div className="rec-head">Pana Charts</div><div className="rec-list">{markets.map((m) => <button key={m.slug} className="rec-item" onClick={() => loadChartDetail(m.slug, 'panel')} type="button">{m.name}</button>)}</div></div>
                  <div className="rec-col"><div className="rec-head">King Starline Charts</div><div className="rec-list"><button className="rec-item" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">ALL KING STARLINE</button>{starline.map((s) => <button key={s.time} className="rec-item" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">{s.time}</button>)}</div></div>
                  <div className="rec-col"><div className="rec-head">King Jackpot Charts</div><div className="rec-list"><button className="rec-item" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">ALL KING JACKPOT</button>{jackpot.map((j) => <button key={j.time} className="rec-item" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">{j.time}</button>)}</div></div>
                </div>
              </div>
              <div className="card">
                <h3>All Satta Matka Chart | Jodi Chart | Pana Chart | King Starline &amp; Jackpot Chart</h3>
                <p className="muted" style={{ fontSize: '13.5px', marginTop: 8 }}>
                  Click any market or hourly slot above to inspect full weekly Monday–Sunday records, Red Bracket highlights, and Starline matrices.
                </p>
              </div>
            </div>
          </section>
        )}

        {view === 'charts' && (
          <section className="view-section active">
            <div className="container section-stack">
              <div className="centered-head"><h2>All Satta Matka Chart</h2></div>
              <div className="records-grid">
                <div className="rec-col"><div className="rec-head">Jodi Charts</div><div className="rec-list">{markets.map((m) => <button key={m.slug} className="rec-item" onClick={() => loadChartDetail(m.slug, 'jodi')} type="button">{m.name}</button>)}</div></div>
                <div className="rec-col"><div className="rec-head">Pana Charts</div><div className="rec-list">{markets.map((m) => <button key={m.slug} className="rec-item" onClick={() => loadChartDetail(m.slug, 'panel')} type="button">{m.name}</button>)}</div></div>
                <div className="rec-col"><div className="rec-head">Starline Charts</div><div className="rec-list"><button className="rec-item" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">ALL KING STARLINE</button>{starline.map((s) => <button key={s.time} className="rec-item" onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">{s.time}</button>)}</div></div>
                <div className="rec-col"><div className="rec-head">Jackpot Charts</div><div className="rec-list"><button className="rec-item" onClick={() => loadChartDetail(chartSlug, 'jackpot')} type="button">ALL KING JACKPOT</button>{jackpot.map((j) => <button key={j.time} className="rec-item" onClick={() => loadChartDetail(chartSlug, 'jackpot')} type="button">{j.time}</button>)}</div></div>
              </div>
              <div className="card">
                <h3>All Satta Matka Chart | Jodi Chart | Pana Chart | King Starline &amp; Jackpot Chart</h3>
                <p className="muted" style={{ fontSize: '13.5px', marginTop: 8 }}>
                  Click any market or hourly slot above to inspect full weekly Monday–Sunday records, Red Bracket highlights, and Starline matrices.
                </p>
              </div>
            </div>
          </section>
        )}

        {view === 'chart-detail' && (
          <section className="view-section active">
            <div className="container section-stack">
              <div className="section-head">
                <div>
                  <h2>
                    {chartMode === 'starline'
                      ? 'King Starline Matrix'
                      : chartMode === 'jackpot'
                      ? '777 Jackpot Matrix'
                      : `${markets.find((m) => m.slug === chartSlug)?.name || chartSlug.toUpperCase()} — ${chartMode === 'panel' ? 'Pana Chart' : 'Jodi Chart'}`}
                  </h2>
                  <p className="muted">Historical records with Red Bracket highlights</p>
                </div>
                <div className="chart-controls">
                  <select value={chartSlug} onChange={(e) => loadChartDetail(e.target.value, chartMode === 'starline' || chartMode === 'jackpot' ? 'jodi' : chartMode)}>
                    {markets.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
                  </select>
                  <div className="seg-group">
                    <button className={`seg-btn ${chartMode === 'jodi' ? 'active' : ''}`} onClick={() => loadChartDetail(chartSlug, 'jodi')} type="button">Jodi Chart</button>
                    <button className={`seg-btn ${chartMode === 'panel' ? 'active' : ''}`} onClick={() => loadChartDetail(chartSlug, 'panel')} type="button">Pana Chart</button>
                    <button className={`seg-btn ${chartMode === 'starline' ? 'active' : ''}`} onClick={() => loadChartDetail(chartSlug, 'starline')} type="button">Starline Matrix</button>
                    <button className={`seg-btn ${chartMode === 'jackpot' ? 'active' : ''}`} onClick={() => loadChartDetail(chartSlug, 'jackpot')} type="button">Jackpot Matrix</button>
                  </div>
                </div>
              </div>

              <div className="card table-wrap">
                <table className={`chart-table ${chartMode === 'starline' || chartMode === 'jackpot' ? 'starline-matrix' : ''}`}>
                  <thead>
                    {chartMode === 'starline' ? (
                      <tr><th>Date</th>{starline.map((s) => <th key={s.time}>{s.time}</th>)}</tr>
                    ) : chartMode === 'jackpot' ? (
                      <tr><th>Date</th>{jackpot.map((j) => <th key={j.time}>{j.time}</th>)}</tr>
                    ) : (
                      <tr><th>Week</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th></tr>
                    )}
                  </thead>
                  <tbody>
                    {chartMode === 'starline' || chartMode === 'jackpot'
                      ? (() => {
                          const cat = chartMode === 'starline' ? 'starline' : 'gali';
                          const slots = chartMode === 'starline' ? starline : jackpot;
                          const wsGames = adminState?.games || [];
                          const wsResults = adminState?.results || [];
                          const normName = (s) => String(s || '').toUpperCase().replace(/\s+/g, ' ').trim();
                          const pDigit = (p) => (p && /^\d{3}$/.test(p) ? String((Number(p[0]) + Number(p[1]) + Number(p[2])) % 10) : '*');
                          const dateSet = new Set();
                          for (let i = 0; i < 14; i++) {
                            const dt = new Date();
                            dt.setDate(dt.getDate() - i);
                            dateSet.add(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`);
                          }
                          for (const r of wsResults) {
                            const g = wsGames.find((x) => x.id === r.gameId && x.cat === cat);
                            if (g && r.date) dateSet.add(r.date);
                          }
                          const dates = Array.from(dateSet).sort((a, b) => b.localeCompare(a));
                          return dates.map((dStr) => {
                            const [yy, mm, dd] = dStr.split('-');
                            return (
                              <tr key={dStr}>
                                <td className="week-cell">{`${dd}/${mm}/${yy}`}</td>
                                {slots.map((s) => {
                                  const g = wsGames.find((x) => (s.id ? x.id === s.id : x.cat === cat && normName(x.name) === normName(s.time)));
                                  const r = g ? wsResults.find((x) => x.gameId === g.id && x.date === dStr) : null;
                                  const p = r?.openPana || '***';
                                  const ank = r?.openPana ? pDigit(r.openPana) : '*';
                                  return (
                                    <td key={s.time}>
                                      <div className="star-cell">
                                        <span>{p}</span><span>{ank}</span>
                                      </div>
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          });
                        })()
                      : chartWeeks.map((row) => (
                          <tr key={row.weekRange}>
                            <td className="week-cell">{String(row.weekRange || '').replace(/\/20(\d{2})/g, '/$1').replace(/\s*(?:-|to)\s*/i, '\nto\n')}</td>
                            {row.entries.map((e) => (
                              <td key={e.day}>
                                {chartMode === 'jodi' ? (
                                  <span className={`jodi-val ${e.isRed ? 'jodi-red' : ''}`}>{e.jodi}</span>
                                ) : (
                                  <div className="panel-cell">
                                    <div className="panna-col">{e.openPanna.split('').map((d, i) => <span key={i}>{d}</span>)}</div>
                                    <span className={`jodi-val ${e.isRed ? 'jodi-red' : ''}`}>{e.jodi}</span>
                                    <div className="panna-col">{e.closePanna.split('').map((d, i) => <span key={i}>{d}</span>)}</div>
                                  </div>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                  </tbody>
                </table>
              </div>

              <div className="chart-footer-btns">
                <button className="btn-amber-pill" onClick={() => setView('charts')} type="button">&larr; BACK</button>
                <a href="#top" className="btn-amber-pill">&uarr; GO TO TOP</a>
              </div>
            </div>
          </section>
        )}

        {view === 'wallet' && walletData && (
          <section className="view-section active">
            <div className="container section-stack">
              <div className="section-head">
                <div>
                  <h2>{walletData.user.username}</h2>
                  <p className="muted">Player ID: {walletData.user.id} · Mobile: {walletData.user.mobile}</p>
                </div>
                <button
                  className="btn-danger"
                  onClick={async () => {
                    await apiFetch('/api/v1/auth/logout', { method: 'POST' }).catch(() => {});
                    setToken('');
                    localStorage.removeItem('sara_player_token');
                    await loadAll('');
                    setView('home');
                    notify('Logged out');
                  }}
                  type="button"
                >
                  Logout
                </button>
              </div>

              <div className="kpi-row">
                <div className="kpi-card gold"><span>Total Balance</span><strong>₹{walletData.wallet.totalBalance.toLocaleString('en-IN')}</strong></div>
                <div className="kpi-card"><span>Main (Withdrawable)</span><strong>₹{walletData.wallet.mainBalance.toLocaleString('en-IN')}</strong></div>
                <div className="kpi-card"><span>Deposit (1x Play-Through)</span><strong>₹{walletData.wallet.depositBalance.toLocaleString('en-IN')}</strong></div>
                <div className="kpi-card"><span>Ledger Version</span><strong>v{walletData.wallet.version}</strong></div>
              </div>

              <div className="two-col">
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
                        notify(res.deposit.status === 'APPROVED' ? `₹${depAmount} credited instantly!` : `Submitted (${res.deposit.id})`);
                        await Promise.all([loadAll(), refreshWallet()]);
                      } catch (err) {
                        notify(err.message, true);
                      }
                    }}
                  >
                    <label>Method
                      <select value={depMethod} onChange={(e) => setDepMethod(e.target.value)}>
                        <option value="UPI_AUTO">Auto UPI Intent (Instant Credit)</option>
                        <option value="MANUAL_QR">Manual QR / UPI (12-digit UTR)</option>
                      </select>
                    </label>
                    <label>Amount (₹)<input type="number" min="500" step="100" value={depAmount} onChange={(e) => setDepAmount(e.target.value)} required /></label>
                    {depMethod === 'MANUAL_QR' && (
                      <label>12-Digit UTR (Admin UPI: <code>{bootstrap?.settings?.activeUpiId}</code>)
                        <input type="text" maxLength={12} value={depUtr} onChange={(e) => setDepUtr(e.target.value)} placeholder="e.g. 433910299999" />
                      </label>
                    )}
                    <button className="btn-amber-pill" type="submit">Submit Deposit</button>
                  </form>
                </div>

                <div className="card">
                  <h3>Withdraw Funds &amp; Bank/UPI</h3>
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
                        await Promise.all([loadAll(), refreshWallet()]);
                      } catch (err) {
                        notify(err.message, true);
                      }
                    }}
                  >
                    <label>Payout Method
                      <select value={wdMethod} onChange={(e) => setWdMethod(e.target.value)}>
                        <option value="UPI">Verified UPI ID</option>
                        <option value="BANK">Saved Bank Account</option>
                      </select>
                    </label>
                    <label>Amount (₹)<input type="number" min="500" step="100" value={wdAmount} onChange={(e) => setWdAmount(e.target.value)} required /></label>
                    <button className="btn-soft-pill" type="submit">Request Withdrawal</button>
                  </form>

                  <form
                    className="stack-form"
                    style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await apiFetch('/api/v1/account/bank', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ upiId: accUpi, accountNo: accNo }),
                        });
                        notify('Payout details saved');
                      } catch (err) {
                        notify(err.message, true);
                      }
                    }}
                  >
                    <div className="form-row">
                      <label>UPI ID <input value={accUpi} onChange={(e) => setAccUpi(e.target.value)} /></label>
                      <label>Bank A/C <input value={accNo} onChange={(e) => setAccNo(e.target.value)} /></label>
                    </div>
                    <button className="btn-soft-pill" type="submit">Save Payout Details</button>
                  </form>
                </div>
              </div>

              <div className="two-col">
                <div className="card">
                  <div className="section-head compact">
                    <h3>My Bids</h3>
                    <select value={bidsFilter} onChange={(e) => setBidsFilter(e.target.value)} style={{ width: 'auto' }}>
                      <option value="ALL">All</option><option value="PENDING">Pending</option><option value="WON">Won</option><option value="LOST">Lost</option>
                    </select>
                  </div>
                  <div className="list-stack">
                    {myBids
                      .filter((b) => bidsFilter === 'ALL' || b.status === bidsFilter)
                      .map((b) => (
                        <div key={b.id} className="list-item">
                          <div><strong>{b.marketName} · {b.betType} ({b.pick})</strong><div className="muted">{b.id} · {b.session} · Stake ₹{b.stake}</div></div>
                          <div style={{ textAlign: 'right' }}><span className={`badge badge-${b.status}`}>{b.status}</span><div className="muted">{b.status === 'WON' ? `+₹${b.wonAmount}` : `Win ₹${b.potentialWin}`}</div></div>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="card">
                  <div className="section-head compact"><h3>Passbook Ledger</h3><span className="muted">Append-only</span></div>
                  <div className="list-stack">
                    {walletData.ledger.slice(0, 25).map((l) => (
                      <div key={l.id} className="list-item">
                        <div><strong>{l.type}</strong><div className="muted">{l.note}</div></div>
                        <div style={{ textAlign: 'right' }}><strong style={{ color: l.amount >= 0 ? '#16a34a' : '#dc2626' }}>{l.amount >= 0 ? '+' : ''}₹{l.amount}</strong><div className="muted">Bal ₹{l.balanceAfter}</div></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)', padding: '28px 16px 108px', textAlign: 'center', marginTop: 24 }}>
        <div className="container" style={{ maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <SaraLogoSvg width={86} />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'left', maxWidth: 420 }}>
            <span style={{ width: 34, height: 34, borderRadius: '50%', border: '2px solid #dc2626', color: '#dc2626', fontWeight: 800, fontSize: 12, display: 'inline-grid', placeItems: 'center', flexShrink: 0 }}>
              18+
            </span>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'var(--muted)' }}>
              Players need to be 18+ in order to register. Underage gambling is prohibited.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, flexWrap: 'wrap', padding: '4px 0' }}>
            <a href="https://www.begambleaware.org" target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: '#e5a922', fontWeight: 800, fontSize: 16, lineHeight: 1.1, textAlign: 'left' }}>
              BeGamble<sup style={{ fontSize: 10 }}>®</sup><br />Aware<span style={{ fontWeight: 600, fontSize: 13 }}>.org</span>
            </a>
            <a href="https://www.gamblingtherapy.org" target="_blank" rel="noreferrer" style={{ textDecoration: 'none', color: '#e5a922', fontWeight: 900, fontSize: 16, lineHeight: 1.05, textAlign: 'left' }}>
              gambling<br />therapy
            </a>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 12px', fontSize: 12.5, color: 'var(--text)', lineHeight: 1.6 }}>
            <a href="/privacy-policy" style={{ color: 'inherit', textDecoration: 'none' }}>Privacy Policy</a>
            <span style={{ color: 'var(--border)' }}>|</span>
            <a href="/delete-account" style={{ color: 'inherit', textDecoration: 'none' }}>Data Deletion</a>
            <span style={{ color: 'var(--border)' }}>|</span>
            <button type="button" onClick={() => setLegalModal('terms')} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}>Terms &amp; Conditions</button>
            <span style={{ color: 'var(--border)' }}>|</span>
            <button type="button" onClick={() => setLegalModal('disclaimer')} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}>Disclaimer</button>
            <span style={{ color: 'var(--border)' }}>|</span>
            <button type="button" onClick={() => setLegalModal('about')} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}>About Us</button>
            <span style={{ color: 'var(--border)' }}>|</span>
            <button type="button" onClick={() => setLegalModal('game')} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}>About the Game</button>
            <span style={{ color: 'var(--border)' }}>|</span>
            <button type="button" onClick={() => setLegalModal('rules')} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}>Game Rules</button>
            <span style={{ color: 'var(--border)' }}>|</span>
            <button type="button" onClick={() => setLegalModal('blog')} style={{ background: 'none', border: 0, padding: 0, color: 'inherit', font: 'inherit', cursor: 'pointer' }}>Blog</button>
          </div>

          <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>
            Copyright © 2022-2026 <strong style={{ color: '#d97706', fontWeight: 700 }}>saramatka777.com (Sara777)</strong>. All Rights Reserved.
          </p>
        </div>
      </footer>

      {legalModal && (() => {
        const LEGAL_CONTENT = {
          terms: {
            title: 'Terms & Conditions',
            body: [
              'By accessing saramatka777.com or using the SARA777 Android application, you confirm that you are at least 18 years old and agree to abide by all platform rules.',
              'All market bids must be submitted before the official Open/Close Bid Last Time. Once a bid is confirmed, it cannot be cancelled after market cutoff.',
              'Deposits and withdrawals are processed only through verified UPI/bank accounts registered to the player.',
            ],
          },
          disclaimer: {
            title: 'Disclaimer',
            body: [
              'SARA777 (saramatka777.com) provides live Matka charts, market timings, and entertainment services strictly for informational and recreational purposes for adults 18+.',
              'Please check and comply with your local state or regional laws before participating. Underage access is strictly prohibited.',
            ],
          },
          about: {
            title: 'About Us — SARA777',
            body: [
              'SARA777 (saramatka777.com) is built for fast, transparent live Matka results, complete historical Jodi & Pana charts, and 24/7 customer support.',
              'Our platform offers Main Markets, Starline hourly slots, and Jackpot games with instant wallet ledger updates.',
            ],
          },
          game: {
            title: 'About the Game',
            body: [
              'Classic Matka features Single Digit (0–9), Jodi (00–99), Single Pana, Double Pana, Triple Pana, Half Sangam, and Full Sangam formats.',
              'Each main market declares an Open Pana + Open Ank, followed by a Close Pana + Close Ank, forming the 2-digit Jodi result.',
            ],
          },
          rules: {
            title: 'Game Rules',
            body: [
              '1. Minimum bid starts at ₹10 per number.',
              '2. Open session bids close before Open Bid Last Time; Close session bids remain open until Close Bid Last Time.',
              '3. Winning payouts are credited automatically to your wallet ledger upon official result declaration according to the published Game Rates.',
            ],
          },
          blog: {
            title: 'SARA777 Updates & Guide',
            body: [
              'How to Read Jodi & Pana Charts: Each row represents Monday to Sunday for a market, showing the 3-digit Open Pana, 2-digit Jodi (Red Brackets highlighted in red), and 3-digit Close Pana.',
              'Tip: Always verify Open/Close Bid Last Times directly on the market card before placing your bids.',
            ],
          },
        };
        const info = LEGAL_CONTENT[legalModal];
        return (
          <div className="modal">
            <div className="modal-backdrop" onClick={() => setLegalModal(null)} />
            <div className="modal-sheet">
              <div className="modal-head">
                <div><span className="amber-pill-badge">SARAMATKA777.COM</span><h3>{info.title}</h3></div>
                <button className="icon-close" onClick={() => setLegalModal(null)} type="button">&times;</button>
              </div>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, lineHeight: 1.55, color: 'var(--text)' }}>
                {info.body.map((p, i) => <p key={i} style={{ margin: 0 }}>{p}</p>)}
                <button className="btn-amber-pill full-width" style={{ marginTop: 8 }} onClick={() => setLegalModal(null)} type="button">Close</button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Market Timing Info Modal */}
      {infoMarket && (() => {
        const add10Min = (timeStr) => {
          const match = String(timeStr || '').match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
          if (!match) return timeStr;
          let h = Number(match[1]);
          let m = Number(match[2]) + 10;
          let ampm = match[3].toUpperCase();
          if (m >= 60) {
            m -= 60;
            if (h === 11) ampm = ampm === 'AM' ? 'PM' : 'AM';
            h = (h % 12) + 1;
          }
          return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
        };
        const now = new Date();
        const dayName = now.toLocaleDateString('en-US', { weekday: 'long' });
        const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        const statusText =
          infoMarket.windowState === 'OPEN_RUNNING'
            ? 'Running for open'
            : infoMarket.windowState === 'OPEN_CLOSED'
              ? 'Running for close'
              : 'Closed';
        const statusBg =
          infoMarket.windowState === 'OPEN_RUNNING'
            ? '#16a34a'
            : infoMarket.windowState === 'OPEN_CLOSED'
              ? '#d97706'
              : '#6b7280';

        return (
          <div className="modal">
            <div className="modal-backdrop" onClick={() => setInfoMarket(null)} />
            <div className="modal-sheet info-modal-sheet">
              <div className="sheet-handle" />
              <div className="modal-head" style={{ justifyContent: 'center', position: 'relative' }}>
                <h3 style={{ color: 'var(--amber)', fontWeight: 900, fontSize: 20 }}>{infoMarket.name}</h3>
                <button
                  className="icon-close"
                  style={{ position: 'absolute', right: 0 }}
                  onClick={() => setInfoMarket(null)}
                  type="button"
                >
                  &times;
                </button>
              </div>

              <div className="info-date-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="cal-box">📅</div>
                  <div>
                    <strong style={{ display: 'block', fontSize: 14 }}>{dayName}</strong>
                    <span className="muted">{dateStr}</span>
                  </div>
                </div>
                <span className="info-status-pill" style={{ background: statusBg }}>
                  {statusText}
                </span>
              </div>

              <div className="timing-box open">
                <div className="timing-box-head">{infoMarket.isSlot ? 'Draw Timing' : 'Open'}</div>
                <div className="timing-row">
                  <span>{infoMarket.isSlot ? 'Bid Last Time' : 'Open Bid Last Time'}</span>
                  <strong>{infoMarket.openTime}</strong>
                </div>
                <div className="timing-row">
                  <span>{infoMarket.isSlot ? 'Result Time' : 'Open Result Time'}</span>
                  <strong>{add10Min(infoMarket.openTime)}</strong>
                </div>
              </div>

              {!infoMarket.isSlot && infoMarket.closeTime && (
                <div className="timing-box close">
                  <div className="timing-box-head">Close</div>
                  <div className="timing-row">
                    <span>Close Bid Last Time</span>
                    <strong>{infoMarket.closeTime}</strong>
                  </div>
                  <div className="timing-row">
                    <span>Close Result Time</span>
                    <strong>{add10Min(infoMarket.closeTime)}</strong>
                  </div>
                </div>
              )}

              <button className="btn-amber-pill full-width" style={{ marginTop: 14, padding: '12px' }} onClick={() => setInfoMarket(null)} type="button">
                OK
              </button>
            </div>
          </div>
        );
      })()}

      {/* APK Download Modal */}
      {apkModal && (
        <div className="modal">
          <div className="modal-backdrop" onClick={() => setApkModal(false)} />
          <div className="modal-sheet">
            <div className="modal-head">
              <div><span className="amber-pill-badge">ANDROID APK</span><h3>Download SARA777 App</h3></div>
              <button className="icon-close" onClick={() => setApkModal(false)} type="button">&times;</button>
            </div>
            <div className="modal-body">
              <div className="list-item">
                <div><strong>SARA777 Official Android APK</strong><div className="muted">Version {bootstrap?.settings?.apkVersion || '2.0.4'} · Direct APK · 4.5 MB</div></div>
                <span className="badge badge-WON">VERIFIED</span>
              </div>
              <div className="preview-box">
                1. Tap Download APK below.<br />
                2. Allow &quot;Install from Unknown Sources&quot; in Android Settings.<br />
                3. Open SARA777 App &amp; login with Mobile + 4-Digit MPIN.
              </div>
              <a
                className="btn-amber-pill full-width"
                href="/sara777.apk"
                download="sara777-v2.0.4.apk"
                onClick={() => {
                  setApkModal(false);
                  notify(`Downloading sara777-v${bootstrap?.settings?.apkVersion || '2.0.4'}.apk...`);
                }}
              >
                ⬇ Download sara777-v{bootstrap?.settings?.apkVersion || '2.0.4'}.apk
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal */}
      {authModal && (
        <div className="modal">
          <div className="modal-backdrop" onClick={() => setAuthModal(false)} />
          <div className="modal-sheet">
            <div className="modal-head">
              <div><span className="amber-pill-badge">PLAYER ACCOUNT</span><h3>Login or Create Account</h3></div>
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
                        await handleAuthSuccess(
                          res,
                          res.isNewUser
                            ? `Welcome ${res.user.username}! ₹500 Bonus added.`
                            : `Welcome back, ${res.user.username}!`
                        );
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
                        <label>Your Name (New Player)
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
                      await handleAuthSuccess(res, `Welcome back, ${res.user.username}!`);
                    } catch (err) {
                      notify(err.message, true);
                    }
                  }}
                >
                  <label>10-Digit Mobile <input value={loginMobile} onChange={(e) => setLoginMobile(e.target.value)} maxLength={10} required /></label>
                  <label>4-Digit MPIN <input type="password" value={loginMpin} onChange={(e) => setLoginMpin(e.target.value)} maxLength={4} required /></label>
                  <button className="btn-amber-pill full-width" type="submit">Login to Play</button>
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
              <div><span className="amber-pill-badge">3-TAP PLAY FLOW</span><h3>Place Bet</h3></div>
              <button className="icon-close" onClick={() => setPlayModal(false)} type="button">&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <label>1. Market
                  <select value={playMarket} onChange={(e) => setPlayMarket(e.target.value)}>
                    {markets.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
                  </select>
                </label>
                <label>Session
                  <select value={playSession} onChange={(e) => setPlaySession(e.target.value)}>
                    <option value="OPEN" disabled={markets.find((m) => m.slug === playMarket)?.windowState === 'OPEN_CLOSED'}>OPEN</option>
                    <option value="CLOSE">CLOSE</option>
                  </select>
                </label>
              </div>
              <label>2. Bet Type
                <select value={playBetType} onChange={(e) => setPlayBetType(e.target.value)}>
                  <option value="SINGLE_DIGIT">Single Digit (Ank) — 9.5x</option>
                  <option value="JODI">Jodi Digit — 95x</option>
                  <option value="RED_BRACKET">Red Bracket — 95x</option>
                  <option value="SP">Single Panna (SP) — 140x</option>
                  <option value="DP">Double Panna (DP) — 280x</option>
                  <option value="TP">Triple Panna (TP) — 700x</option>
                  <option value="HALF_SANGAM">Half Sangam — 1000x</option>
                  <option value="FULL_SANGAM">Full Sangam — 10000x</option>
                </select>
              </label>

              <div className="helper-box">
                <div className="helper-head">
                  <strong>Bulk / Helper Shortcuts</strong>
                  <select value={helperTool} onChange={(e) => { setHelperTool(e.target.value); if (e.target.value === 'NONE') setGeneratedPicks([]); }}>
                    <option value="NONE">Manual Single Pick</option>
                    <option value="MOTOR">SP/DP Motor (4–10 digits)</option>
                    <option value="BY_ANK">All Pannas by Ank (0–9)</option>
                    <option value="ODD_EVEN">Odd / Even Single Digits</option>
                    <option value="JODI_FAMILY">Jodi Family (8 Cut Combinations)</option>
                    <option value="CYCLE_JODI">Cycle Jodi (All 2-Digit Pairs)</option>
                  </select>
                </div>
                {helperTool !== 'NONE' && (
                  <div className="helper-controls">
                    <input value={helperInput} onChange={(e) => setHelperInput(e.target.value)} placeholder="e.g. 1234 or Ank 4 or ODD" />
                    <button
                      className="btn-soft-pill"
                      onClick={async () => {
                        try {
                          const subtype = ['SP', 'DP', 'TP'].includes(playBetType) ? playBetType : 'SP';
                          const res = await apiFetch('/api/v1/helpers/expand', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ tool: helperTool, input: helperInput, subtype }),
                          });
                          if (!res.picks.length) throw new Error('No valid picks generated');
                          setGeneratedPicks(res.picks);
                        } catch (err) {
                          notify(err.message, true);
                        }
                      }}
                      type="button"
                    >
                      Generate
                    </button>
                  </div>
                )}
              </div>

              {generatedPicks.length === 0 ? (
                <div>
                  <label>3. Enter Number / Panna
                    <input value={playPick} onChange={(e) => setPlayPick(e.target.value)} placeholder="e.g. 4 or 130" />
                  </label>
                  <div className="chip-row">
                    {pannaSuggestions.map((m) => (
                      <button key={m.panna} className="pick-chip" onClick={() => setPlayPick(m.panna)} type="button">
                        {m.panna} (Ank {m.ank})
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="helper-head">
                    <span>Generated Picks (<strong>{generatedPicks.length}</strong>)</span>
                    <button className="text-btn" onClick={() => { setGeneratedPicks([]); setHelperTool('NONE'); }} type="button">Clear</button>
                  </div>
                  <div className="chip-row">{generatedPicks.map((p) => <span key={p} className="pick-chip">{p}</span>)}</div>
                </div>
              )}

              <div>
                <span className="field-label">Stake per Pick (₹)</span>
                <div className="stake-chips">
                  {[10, 50, 100, 500, 1000].map((s) => (
                    <button key={s} className={`chip-btn ${Number(playStake) === s ? 'active' : ''}`} onClick={() => setPlayStake(s)} type="button">
                      ₹{s}
                    </button>
                  ))}
                </div>
                <input type="number" min={10} max={10000} value={playStake} onChange={(e) => setPlayStake(e.target.value)} />
              </div>

              <div className="bet-summary">
                <div><span>Total Deduction</span><strong>₹{totalDeduction.toLocaleString('en-IN')}</strong></div>
                <div><span>Potential Win / Pick</span><strong>₹{potentialWin.toLocaleString('en-IN')}</strong></div>
              </div>

              <button
                className="btn-amber-pill full-width"
                onClick={async () => {
                  try {
                    const picks = generatedPicks.length ? generatedPicks : [playPick.trim()];
                    const res = await apiFetch('/api/v1/bets', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ marketSlug: playMarket, session: playSession, betType: playBetType, picks, stake: Number(playStake) }),
                    });
                    setGeneratedPicks([]);
                    setPlayModal(false);
                    await loadAll();
                    notify(`Placed ${res.bets.length} bet(s) · Total ₹${res.totalStake}`);
                  } catch (err) {
                    notify(err.message, true);
                  }
                }}
                type="button"
              >
                Confirm &amp; Place Bet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Scroll Bar: APK + WhatsApp + Back to Top */}
      {showFloatingBar && (
        <div className="floating-scroll-actions">
          <div className="floating-left">
            <a className="float-apk-btn" href="/sara777.apk" download="SARA777.apk" onClick={() => notify('Downloading SARA777.apk...')}>
              ⬇ APK
            </a>
            <a className="float-wa-btn" href={waHref} target="_blank" rel="noopener noreferrer">
              💬 WhatsApp
            </a>
          </div>
          <button
            className="float-top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            type="button"
            aria-label="Back to top"
            title="Back to Top"
          >
            ↑
          </button>
        </div>
      )}

      <nav className="mobile-nav">
        <button className={`m-nav-btn ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')} type="button">Home</button>
        <button className={`m-nav-btn ${view === 'charts' || view === 'chart-detail' ? 'active' : ''}`} onClick={() => setView('charts')} type="button">Charts</button>
        <button
          className={`m-nav-btn ${view === 'wallet' ? 'active' : ''}`}
          onClick={() => { window.location.href = '/play'; }}
          type="button"
        >
          Account
        </button>
        <Link className="m-nav-btn" href="/play" style={{ textAlign: 'center', textDecoration: 'none' }}>Play</Link>
      </nav>
    </>
  );
}

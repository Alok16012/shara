const state = {
  token: localStorage.getItem('sara_player_token') || '',
  bootstrap: null,
  markets: [],
  starline: [],
  jackpot: [],
  chartMode: 'jodi', // 'jodi' | 'panel' | 'starline'
  selectedChartSlug: 'kalyan',
  generatedPicks: [],
  pendingPlaySlug: null,
};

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
    a: 'Yes. Super Admin can trigger Revert Session Result, which reverses WIN credits, resets affected bids to PENDING, and logs the action in the immutable audit log.',
  },
];

async function api(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (state.token) headers['x-player-token'] = state.token;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

function showToast(msg, isError = false) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.style.borderColor = isError ? '#dc2626' : '#f59e0b';
  el.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.add('hidden'), 3200);
}

function switchView(viewName) {
  if (viewName === 'wallet' && !state.bootstrap?.user) {
    openAuthModal();
    return;
  }
  document.querySelectorAll('.view-section').forEach((s) => s.classList.remove('active'));
  document.getElementById(`view-${viewName}`).classList.add('active');
  const navHighlight = viewName === 'chart-detail' ? 'charts' : viewName;
  document.querySelectorAll('[data-view]').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === navHighlight);
  });
  if (viewName === 'wallet') refreshWallet();
  if (viewName === 'chart-detail') loadChartView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openAuthModal() {
  document.getElementById('auth-modal').classList.remove('hidden');
}

function syncAuthUI() {
  const user = state.bootstrap?.user;
  const wallet = state.bootstrap?.wallet;
  const authBtn = document.getElementById('auth-btn');
  const walletPill = document.getElementById('wallet-pill-btn');

  if (user && wallet) {
    authBtn.classList.add('hidden');
    walletPill.classList.remove('hidden');
    document.getElementById('header-player-name').textContent = user.username.split(' ')[0];
    document.getElementById('header-balance').textContent = `₹${wallet.totalBalance.toLocaleString('en-IN')}`;
  } else {
    authBtn.classList.remove('hidden');
    walletPill.classList.add('hidden');
  }
}

function updateClock() {
  const el = document.getElementById('ist-clock');
  if (el) el.textContent = new Date().toLocaleTimeString('en-IN');
}

async function loadBootstrap() {
  const data = await api('/api/v1/bootstrap');
  state.bootstrap = data;
  syncAuthUI();
  document.getElementById('admin-upi-label').textContent = data.settings.activeUpiId;
  renderGameRates();
}

function renderGameRates() {
  const cards = [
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
  document.getElementById('game-rates-grid').innerHTML = cards
    .map(
      (c) => `
      <div class="rate-card">
        <div class="rate-inf">∞</div>
        <strong>${c.name}</strong>
        <span class="rate-pill">${c.rate}</span>
      </div>`
    )
    .join('');
}

async function loadMarketsAndSlots() {
  const [mData, slData, jpData] = await Promise.all([
    api('/api/v1/markets'),
    api('/api/v1/starline'),
    api('/api/v1/jackpot'),
  ]);
  state.markets = mData.markets;
  state.starline = slData.slots;
  state.jackpot = jpData.slots;

  renderTimeTable();
  renderMarkets();
  renderHomeStarlineAndJackpot();
  populateDropdownsAndRecords();
  populateMarketSelects();
}

function renderTimeTable() {
  document.getElementById('timetable-tbody').innerHTML = state.markets
    .map(
      (m) => `
      <tr>
        <td><strong>${m.name}</strong></td>
        <td class="col-open">${m.openTime}</td>
        <td class="col-close">${m.closeTime}</td>
      </tr>`
    )
    .join('');
}

function renderMarkets() {
  const grid = document.getElementById('markets-grid');
  const q = document.getElementById('market-search').value.trim().toLowerCase();
  const cat = document.getElementById('market-category').value;
  const st = document.getElementById('market-status').value;

  const list = state.markets.filter((m) => {
    if (cat !== 'ALL' && m.category !== cat) return false;
    if (st !== 'ALL' && m.windowState !== st) return false;
    if (q && !m.name.toLowerCase().includes(q)) return false;
    return true;
  });

  grid.innerHTML = '';
  if (!list.length) {
    grid.innerHTML = '<p class="muted">No markets match your filter.</p>';
    return;
  }

  const statusText = {
    OPEN_RUNNING: 'Running for open',
    OPEN_CLOSED: 'Running for close',
    MARKET_CLOSED: 'Closed',
  };
  const statusClass = {
    OPEN_RUNNING: '',
    OPEN_CLOSED: 'close',
    MARKET_CLOSED: 'closed',
  };

  list.forEach((m) => {
    const canPlay = m.windowState !== 'MARKET_CLOSED';
    const card = document.createElement('article');
    card.className = 'sara-card';
    card.innerHTML = `
      <div class="sara-card-top">
        <div>
          <div class="sara-name">${m.name} ⓘ</div>
          <div class="sara-result">${m.openPanna}-${m.jodi}-${m.closePanna}</div>
        </div>
        <div style="text-align:right">
          <div class="sara-status ${statusClass[m.windowState] || ''}">${statusText[m.windowState] || m.windowState}</div>
          <button class="play-pill" data-play-slug="${m.slug}" ${canPlay ? '' : 'disabled'} type="button">
            ▶ ${canPlay ? 'Play' : 'Closed'}
          </button>
        </div>
      </div>
      <div class="sara-card-bottom">
        <button class="chart-pill-btn" data-open-chart="${m.slug}" data-mode="jodi" type="button">Jodi Chart</button>
        <button class="chart-pill-btn" data-open-chart="${m.slug}" data-mode="panel" type="button">Pana Chart</button>
      </div>`;
    grid.appendChild(card);
  });
}

function renderHomeStarlineAndJackpot() {
  document.getElementById('home-starline-grid').innerHTML = state.starline
    .map(
      (s) => `
      <div class="sara-card">
        <div class="sara-card-top">
          <div>
            <div class="sara-name">${s.time} ⓘ</div>
            <div class="sara-result">${s.panna}-${s.digit}</div>
          </div>
          <div style="text-align:right">
            <div class="sara-status ${s.status === 'DECLARED' ? 'closed' : ''}">${s.status === 'DECLARED' ? 'Declared' : 'Running for open'}</div>
            <button class="play-pill" data-play-slug="kalyan" type="button">▶ Play</button>
          </div>
        </div>
        <div class="sara-card-bottom">
          <button class="chart-pill-btn" data-open-starline="1" type="button">Starline Chart</button>
        </div>
      </div>`
    )
    .join('');

  document.getElementById('home-jackpot-grid').innerHTML = state.jackpot
    .map(
      (j) => `
      <div class="sara-card">
        <div class="sara-card-top">
          <div>
            <div class="sara-name">${j.time} ⓘ</div>
            <div class="sara-result">${j.jodi}</div>
          </div>
          <div style="text-align:right">
            <div class="sara-status ${j.status === 'DECLARED' ? 'closed' : ''}">${j.status === 'DECLARED' ? 'Declared' : 'Running for open'}</div>
            <button class="play-pill" data-play-slug="kalyan" type="button">▶ Play</button>
          </div>
        </div>
        <div class="sara-card-bottom">
          <button class="chart-pill-btn" data-open-starline="1" type="button">Jackpot Chart</button>
        </div>
      </div>`
    )
    .join('');
}

function populateDropdownsAndRecords() {
  const jodiLinks = state.markets
    .map((m) => `<button class="dd-link" data-open-chart="${m.slug}" data-mode="jodi" type="button">${m.name}</button>`)
    .join('');
  const panaLinks = state.markets
    .map((m) => `<button class="dd-link" data-open-chart="${m.slug}" data-mode="panel" type="button">${m.name}</button>`)
    .join('');
  const starLinks = [
    `<button class="dd-link" data-open-starline="1" type="button">ALL KING STARLINE</button>`,
    ...state.starline.map((s) => `<button class="dd-link" data-open-starline="1" type="button">${s.time}</button>`),
  ].join('');

  document.getElementById('dd-jodi').innerHTML = jodiLinks;
  document.getElementById('dd-pana').innerHTML = panaLinks;
  document.getElementById('dd-starline').innerHTML = starLinks;

  const recCols = [
    {
      title: 'Jodi Charts',
      items: state.markets.map((m) => ({ label: m.name, attr: `data-open-chart="${m.slug}" data-mode="jodi"` })),
    },
    {
      title: 'Pana Charts',
      items: state.markets.map((m) => ({ label: m.name, attr: `data-open-chart="${m.slug}" data-mode="panel"` })),
    },
    {
      title: 'King Starline Charts',
      items: [
        { label: 'ALL KING STARLINE', attr: 'data-open-starline="1"' },
        ...state.starline.map((s) => ({ label: s.time, attr: 'data-open-starline="1"' })),
      ],
    },
    {
      title: 'King Jackpot Charts',
      items: [
        { label: 'ALL KING JACKPOT', attr: 'data-open-starline="1"' },
        ...state.jackpot.map((j) => ({ label: j.time, attr: 'data-open-starline="1"' })),
      ],
    },
  ];

  const directoryHtml = recCols
    .map(
      (col) => `
      <div class="rec-col">
        <div class="rec-head">${col.title}</div>
        <div class="rec-list">
          ${col.items.map((it) => `<button class="rec-item" ${it.attr} type="button">${it.label}</button>`).join('')}
        </div>
      </div>`
    )
    .join('');

  document.getElementById('records-directory').innerHTML = directoryHtml;
  const chartsDir = document.getElementById('charts-page-directory');
  if (chartsDir) chartsDir.innerHTML = directoryHtml;
}

function renderFaqs() {
  const faqHtml = FAQS.map(
    (f, i) => `
    <div class="faq-item">
      <button class="faq-q" data-faq="${i}" type="button">${f.q}<span>+</span></button>
      <div id="faq-a-${i}" class="faq-a hidden">${f.a}</div>
    </div>`
  ).join('');
  document.getElementById('faq-list').innerHTML = faqHtml;
  const chartsFaq = document.getElementById('charts-faq-list');
  if (chartsFaq) chartsFaq.innerHTML = faqHtml;
}

function populateMarketSelects() {
  const options = state.markets.map((m) => `<option value="${m.slug}">${m.name}</option>`).join('');
  ['chart-market-select', 'play-market'].forEach((id) => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const prev = sel.value;
    sel.innerHTML = options;
    if (prev && state.markets.some((m) => m.slug === prev)) sel.value = prev;
  });
  document.getElementById('chart-market-select').value = state.selectedChartSlug;
}

// --- Charts & Starline Matrix ---
async function loadChartView() {
  const thead = document.getElementById('chart-thead');
  const tbody = document.getElementById('chart-tbody');

  document.getElementById('chart-mode-jodi').classList.toggle('active', state.chartMode === 'jodi');
  document.getElementById('chart-mode-panel').classList.toggle('active', state.chartMode === 'panel');
  document.getElementById('chart-mode-starline').classList.toggle('active', state.chartMode === 'starline');

  if (state.chartMode === 'starline') {
    thead.innerHTML = `<tr><th>Date</th>${state.starline.map((s) => `<th>${s.time}</th>`).join('')}</tr>`;
    const rows = [];
    for (let d = 25; d <= 30; d += 1) {
      const cells = state.starline
        .map((s, idx) => {
          const isRed = (d + idx) % 4 === 0;
          const p = s.panna === '***' ? `${120 + ((d * 7 + idx * 13) % 700)}` : s.panna;
          const ank = p.split('').reduce((a, c) => a + Number(c), 0) % 10;
          return `<td><div class="star-cell${isRed ? ' red' : ''}"><span>${p}</span><span>${ank}</span></div></td>`;
        })
        .join('');
      rows.push(`<tr><td class="week-cell">${d}/11/2026</td>${cells}</tr>`);
    }
    tbody.innerHTML = rows.join('');
    return;
  }

  thead.innerHTML = '<tr><th>Week</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th><th>Sun</th></tr>';
  tbody.innerHTML = '<tr><td colspan="8" class="muted">Loading chart...</td></tr>';

  const data = await api(`/api/v1/charts/${encodeURIComponent(state.selectedChartSlug)}`);
  tbody.innerHTML = '';
  data.weeks.forEach((row) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="week-cell">${row.weekRange}</td>`;
    row.entries.forEach((e) => {
      const td = document.createElement('td');
      const red = e.isRed ? ' jodi-red' : '';
      if (state.chartMode === 'jodi') {
        td.innerHTML = `<span class="jodi-val${red}">${e.jodi}</span>`;
      } else {
        td.innerHTML = `
          <div class="panel-cell">
            <div class="panna-col">${e.openPanna.split('').join('<br>')}</div>
            <span class="jodi-val${red}">${e.jodi}</span>
            <div class="panna-col">${e.closePanna.split('').join('<br>')}</div>
          </div>`;
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

// --- 3-Tap Play Modal ---
function openPlayModal(slug) {
  if (!state.bootstrap?.user) {
    state.pendingPlaySlug = slug || 'kalyan';
    openAuthModal();
    showToast('Please login or register to place a bet');
    return;
  }
  if (slug) document.getElementById('play-market').value = slug;
  syncPlaySessionLock();
  updateBetSummary();
  document.getElementById('play-modal').classList.remove('hidden');
}

function syncPlaySessionLock() {
  const slug = document.getElementById('play-market').value;
  const market = state.markets.find((m) => m.slug === slug);
  const sessionSel = document.getElementById('play-session');
  if (market && market.windowState === 'OPEN_CLOSED') {
    sessionSel.value = 'CLOSE';
    sessionSel.querySelector('option[value="OPEN"]').disabled = true;
  } else {
    sessionSel.querySelector('option[value="OPEN"]').disabled = false;
  }
}

function updateBetSummary() {
  const betType = document.getElementById('play-bet-type').value;
  const stake = Number(document.getElementById('play-stake').value) || 0;
  const count = state.generatedPicks.length > 0 ? state.generatedPicks.length : 1;
  const rate = state.bootstrap?.gameRates?.[betType] || { stakeUnit: 10, winUnit: 95 };
  const potWin = Math.round((stake * rate.winUnit) / rate.stakeUnit);
  document.getElementById('summary-deduction').textContent = `₹${(stake * count).toLocaleString('en-IN')}`;
  document.getElementById('summary-win').textContent = `₹${potWin.toLocaleString('en-IN')}`;
}

async function suggestPannas() {
  const betType = document.getElementById('play-bet-type').value;
  const box = document.getElementById('panna-suggestions');
  if (!['SP', 'DP', 'TP'].includes(betType)) {
    box.innerHTML = '';
    return;
  }
  const q = document.getElementById('play-pick').value.trim();
  const data = await api(`/api/v1/pannas/suggest?type=${betType}&q=${encodeURIComponent(q)}`);
  box.innerHTML = data.matches
    .slice(0, 10)
    .map((m) => `<button class="pick-chip" data-suggest="${m.panna}" type="button">${m.panna} (Ank ${m.ank})</button>`)
    .join('');
}

function renderGeneratedPicks() {
  const wrap = document.getElementById('generated-picks-wrap');
  const manual = document.getElementById('manual-pick-wrap');
  if (!state.generatedPicks.length) {
    wrap.classList.add('hidden');
    manual.classList.remove('hidden');
    updateBetSummary();
    return;
  }
  wrap.classList.remove('hidden');
  manual.classList.add('hidden');
  document.getElementById('generated-count').textContent = state.generatedPicks.length;
  document.getElementById('generated-picks-chips').innerHTML = state.generatedPicks
    .map((p) => `<span class="pick-chip">${p}</span>`)
    .join('');
  updateBetSummary();
}

// --- Player Account & Wallet ---
async function refreshWallet() {
  const [wData, bData] = await Promise.all([api('/api/v1/wallet'), api('/api/v1/bets')]);
  const w = wData.wallet;
  const u = wData.user;
  document.getElementById('account-title').textContent = u.username;
  document.getElementById('account-subtitle').textContent = `Player ID: ${u.id} · Mobile: ${u.mobile}`;
  document.getElementById('acc-upi').value = u.bank?.upiId || '';
  document.getElementById('acc-no').value = u.bank?.accountNo || '';

  document.getElementById('header-balance').textContent = `₹${w.totalBalance.toLocaleString('en-IN')}`;
  document.getElementById('w-total-balance').textContent = `₹${w.totalBalance.toLocaleString('en-IN')}`;
  document.getElementById('w-main-balance').textContent = `₹${w.mainBalance.toLocaleString('en-IN')}`;
  document.getElementById('w-deposit-balance').textContent = `₹${w.depositBalance.toLocaleString('en-IN')}`;
  document.getElementById('w-version').textContent = `v${w.version}`;

  const statusFilter = document.getElementById('bids-status-filter').value;
  const bets = bData.bets.filter((b) => statusFilter === 'ALL' || b.status === statusFilter);
  document.getElementById('my-bids-list').innerHTML = bets.length
    ? bets
        .map(
          (b) => `
        <div class="list-item">
          <div><strong>${b.marketName} · ${b.betType} (${b.pick})</strong><div class="muted">${b.id} · ${b.session} · Stake ₹${b.stake}</div></div>
          <div style="text-align:right"><span class="badge badge-${b.status}">${b.status}</span><div class="muted">${b.status === 'WON' ? `+₹${b.wonAmount}` : `Win ₹${b.potentialWin}`}</div></div>
        </div>`
        )
        .join('')
    : '<p class="muted">No bids found.</p>';

  document.getElementById('ledger-list').innerHTML = wData.ledger
    .slice(0, 25)
    .map(
      (l) => `
      <div class="list-item">
        <div><strong>${l.type}</strong><div class="muted">${l.note}</div></div>
        <div style="text-align:right"><strong style="color:${l.amount >= 0 ? '#16a34a' : '#dc2626'}">${l.amount >= 0 ? '+' : ''}₹${l.amount}</strong><div class="muted">Bal ₹${l.balanceAfter}</div></div>
      </div>`
    )
    .join('');
}

async function refreshAdmin() {
  const ov = await api('/api/v1/admin/overview');
  const s = ov.summary;
  document.getElementById('adm-deposits').textContent = `₹${s.totalDeposits.toLocaleString('en-IN')}`;
  document.getElementById('adm-withdrawals').textContent = `₹${s.totalWithdrawals.toLocaleString('en-IN')}`;
  document.getElementById('adm-bids').textContent = `₹${s.totalBidCollection.toLocaleString('en-IN')}`;
  document.getElementById('adm-pnl').textContent = `₹${s.netProfitLoss.toLocaleString('en-IN')}`;

  const items = [
    ...ov.deposits.map((d) => ({ kind: 'DEP', ...d })),
    ...ov.withdrawals.map((w) => ({ kind: 'WDR', ...w })),
  ];
  document.getElementById('finance-queues').innerHTML = items.length
    ? items
        .map((it) => {
          const actions =
            it.status === 'PENDING' && it.kind === 'DEP'
              ? `<button class="btn-amber-pill" data-adm-dep-approve="${it.id}" type="button">Approve</button>
                 <button class="btn-danger" data-adm-dep-reject="${it.id}" type="button">Reject</button>`
              : it.status === 'PENDING' && it.kind === 'WDR'
                ? `<button class="btn-amber-pill" data-adm-wd-pay="${it.id}" type="button">Mark Paid</button>
                   <button class="btn-danger" data-adm-wd-reject="${it.id}" type="button">Reject</button>`
                : `<span class="badge badge-${it.status}">${it.status}</span>`;
          return `<div class="list-item"><div><strong>${it.kind === 'DEP' ? 'Deposit' : 'Withdraw'} ₹${it.amount}</strong><div class="muted">${it.id} · ${it.utrNumber || it.destination || ''}</div></div><div class="form-row">${actions}</div></div>`;
        })
        .join('')
    : '<p class="muted">No finance requests.</p>';

  document.getElementById('audit-log-list').innerHTML = ov.auditLog
    .slice(0, 20)
    .map(
      (a) => `<div class="list-item"><div><strong>${a.action} · ${a.target}</strong><div class="muted">${a.details}</div></div><span class="muted">${a.actor}</span></div>`
    )
    .join('');

  await loadRiskReport();
}

async function loadRiskReport() {
  const slug = document.getElementById('risk-market-select').value || 'kalyan';
  const data = await api(`/api/v1/admin/risk/${encodeURIComponent(slug)}`);
  document.getElementById('risk-digit-bars').innerHTML = data.digitExposure
    .map((d) => `<div class="risk-bar-card"><span>Ank ${d.digit}</span><strong>₹${d.totalStake}</strong><div class="muted">Liab ₹${d.potentialLiability}</div></div>`)
    .join('');
  document.getElementById('risk-panna-list').innerHTML = data.topPannas.length
    ? data.topPannas
        .slice(0, 8)
        .map((p) => `<div class="list-item"><strong>Panna ${p.panna} (${p.type} · Ank ${p.ank})</strong><span>Stake ₹${p.totalStake} · Liability <strong style="color:#dc2626">₹${p.potentialLiability}</strong></span></div>`)
        .join('')
    : '<p class="muted">No pending panna exposure.</p>';
}

// --- Event Listeners ---
document.addEventListener('click', async (e) => {
  const viewBtn = e.target.closest('[data-view]');
  if (viewBtn) return switchView(viewBtn.dataset.view);

  const openChartBtn = e.target.closest('[data-open-chart]');
  if (openChartBtn) {
    state.selectedChartSlug = openChartBtn.dataset.openChart;
    state.chartMode = openChartBtn.dataset.mode || 'jodi';
    document.getElementById('chart-market-select').value = state.selectedChartSlug;
    const marketName = state.markets.find((m) => m.slug === state.selectedChartSlug)?.name || state.selectedChartSlug.toUpperCase();
    document.getElementById('chart-detail-title').textContent = `${marketName} — ${state.chartMode === 'panel' ? 'Pana Chart' : 'Jodi Chart'}`;
    return switchView('chart-detail');
  }

  if (e.target.closest('[data-open-starline]')) {
    state.chartMode = 'starline';
    document.getElementById('chart-detail-title').textContent = 'King Starline & Jackpot Matrix Chart';
    return switchView('chart-detail');
  }

  const faqBtn = e.target.closest('[data-faq]');
  if (faqBtn) {
    const ans = faqBtn.nextElementSibling;
    const isHidden = ans.classList.toggle('hidden');
    faqBtn.querySelector('span').textContent = isHidden ? '+' : '−';
    return;
  }

  const closeAttr = e.target.closest('[data-close-modal]');
  if (closeAttr) {
    document.getElementById(closeAttr.dataset.closeModal).classList.add('hidden');
    return;
  }

  const playBtn = e.target.closest('[data-play-slug]');
  if (playBtn) return openPlayModal(playBtn.dataset.playSlug);

  const stakeBtn = e.target.closest('[data-stake]');
  if (stakeBtn) {
    document.querySelectorAll('.chip-btn').forEach((b) => b.classList.remove('active'));
    stakeBtn.classList.add('active');
    document.getElementById('play-stake').value = stakeBtn.dataset.stake;
    updateBetSummary();
    return;
  }

  const sugBtn = e.target.closest('[data-suggest]');
  if (sugBtn) {
    document.getElementById('play-pick').value = sugBtn.dataset.suggest;
    return;
  }

  if (e.target.dataset.admDepApprove) {
    await api(`/api/v1/admin/deposits/${e.target.dataset.admDepApprove}/approve`, { method: 'POST' });
    showToast('Deposit approved & credited');
    await Promise.all([loadBootstrap(), refreshAdmin()]);
  } else if (e.target.dataset.admDepReject) {
    await api(`/api/v1/admin/deposits/${e.target.dataset.admDepReject}/reject`, { method: 'POST' });
    showToast('Deposit rejected');
    await refreshAdmin();
  } else if (e.target.dataset.admWdPay) {
    await api(`/api/v1/admin/withdrawals/${e.target.dataset.admWdPay}/pay`, { method: 'POST' });
    showToast('Withdrawal marked paid');
    await refreshAdmin();
  } else if (e.target.dataset.admWdReject) {
    await api(`/api/v1/admin/withdrawals/${e.target.dataset.admWdReject}/reject`, { method: 'POST' });
    showToast('Withdrawal rejected & refunded');
    await Promise.all([loadBootstrap(), refreshAdmin()]);
  }
});

document.getElementById('theme-toggle').addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  document.getElementById('theme-toggle').textContent = isDark ? '☀️' : '🌙';
});

document.getElementById('whatsapp-btn').addEventListener('click', (e) => {
  e.preventDefault();
  showToast(`WhatsApp Support: ${state.bootstrap?.settings?.whatsappSupport || '+91-98765-00777'}`);
});

document.getElementById('wallet-pill-btn').addEventListener('click', () => switchView('wallet'));
document.getElementById('open-quick-play').addEventListener('click', () => openPlayModal('kalyan'));

['market-search', 'market-category', 'market-status'].forEach((id) => {
  document.getElementById(id).addEventListener('input', renderMarkets);
  document.getElementById(id).addEventListener('change', renderMarkets);
});

document.getElementById('chart-market-select').addEventListener('change', (e) => {
  state.selectedChartSlug = e.target.value;
  loadChartView();
});

document.getElementById('chart-mode-jodi').addEventListener('click', () => { state.chartMode = 'jodi'; loadChartView(); });
document.getElementById('chart-mode-panel').addEventListener('click', () => { state.chartMode = 'panel'; loadChartView(); });
document.getElementById('chart-mode-starline').addEventListener('click', () => { state.chartMode = 'starline'; loadChartView(); });

document.getElementById('play-market').addEventListener('change', syncPlaySessionLock);
document.getElementById('play-bet-type').addEventListener('change', () => { updateBetSummary(); suggestPannas(); });
document.getElementById('play-pick').addEventListener('input', suggestPannas);
document.getElementById('play-stake').addEventListener('input', updateBetSummary);

document.getElementById('helper-tool').addEventListener('change', (e) => {
  const wrap = document.getElementById('helper-controls');
  if (e.target.value === 'NONE') {
    wrap.classList.add('hidden');
    state.generatedPicks = [];
    renderGeneratedPicks();
  } else {
    wrap.classList.remove('hidden');
  }
});

document.getElementById('helper-apply-btn').addEventListener('click', async () => {
  try {
    const tool = document.getElementById('helper-tool').value;
    const input = document.getElementById('helper-input').value;
    const betType = document.getElementById('play-bet-type').value;
    const subtype = ['SP', 'DP', 'TP'].includes(betType) ? betType : 'SP';
    const data = await api('/api/v1/helpers/expand', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool, input, subtype }),
    });
    if (!data.picks.length) throw new Error('No valid picks generated for input');
    state.generatedPicks = data.picks;
    renderGeneratedPicks();
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('clear-picks-btn').addEventListener('click', () => {
  state.generatedPicks = [];
  document.getElementById('helper-tool').value = 'NONE';
  document.getElementById('helper-controls').classList.add('hidden');
  renderGeneratedPicks();
});

document.getElementById('submit-bet-btn').addEventListener('click', async () => {
  try {
    const marketSlug = document.getElementById('play-market').value;
    const session = document.getElementById('play-session').value;
    const betType = document.getElementById('play-bet-type').value;
    const stake = Number(document.getElementById('play-stake').value);
    const picks = state.generatedPicks.length
      ? state.generatedPicks
      : [document.getElementById('play-pick').value.trim()];

    const res = await api('/api/v1/bets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ marketSlug, session, betType, picks, stake }),
    });
    state.generatedPicks = [];
    renderGeneratedPicks();
    document.getElementById('play-modal').classList.add('hidden');
    document.getElementById('header-balance').textContent = `₹${res.balance.toLocaleString('en-IN')}`;
    showToast(`Placed ${res.bets.length} bet(s) · Total ₹${res.totalStake}`);
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('dep-method').addEventListener('change', (e) => {
  document.getElementById('dep-utr-wrap').classList.toggle('hidden', e.target.value !== 'MANUAL_QR');
});

document.getElementById('deposit-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const method = document.getElementById('dep-method').value;
    const amount = Number(document.getElementById('dep-amount').value);
    const utrNumber = document.getElementById('dep-utr').value;
    const res = await api('/api/v1/wallet/deposit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, amount, utrNumber }),
    });
    showToast(
      res.deposit.status === 'APPROVED'
        ? `₹${amount} credited instantly!`
        : `Deposit submitted for Admin approval (${res.deposit.id})`
    );
    await refreshWallet();
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('withdraw-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const method = document.getElementById('wd-method').value;
    const amount = Number(document.getElementById('wd-amount').value);
    const res = await api('/api/v1/wallet/withdraw', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, amount }),
    });
    showToast(`Withdrawal requested (${res.withdrawal.id})`);
    await refreshWallet();
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('auth-btn').addEventListener('click', openAuthModal);
document.getElementById('auth-tab-login').addEventListener('click', () => {
  document.getElementById('auth-tab-login').classList.add('active');
  document.getElementById('auth-tab-register').classList.remove('active');
  document.getElementById('login-form').classList.remove('hidden');
  document.getElementById('register-form').classList.add('hidden');
});
document.getElementById('auth-tab-register').addEventListener('click', () => {
  document.getElementById('auth-tab-register').classList.add('active');
  document.getElementById('auth-tab-login').classList.remove('active');
  document.getElementById('register-form').classList.remove('hidden');
  document.getElementById('login-form').classList.add('hidden');
});

async function handleAuthSuccess(res, msg) {
  state.token = res.token;
  localStorage.setItem('sara_player_token', res.token);
  document.getElementById('auth-modal').classList.add('hidden');
  await loadBootstrap();
  showToast(msg);
  if (state.pendingPlaySlug) {
    const slug = state.pendingPlaySlug;
    state.pendingPlaySlug = null;
    openPlayModal(slug);
  }
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const mobile = document.getElementById('login-mobile').value;
    const mpin = document.getElementById('login-mpin').value;
    const res = await api('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile, mpin }),
    });
    await handleAuthSuccess(res, `Welcome back, ${res.user.username}!`);
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('demo-login-btn').addEventListener('click', async () => {
  try {
    const res = await api('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile: '9876543210', mpin: '1234' }),
    });
    await handleAuthSuccess(res, `Logged in as ${res.user.username}`);
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const username = document.getElementById('reg-name').value;
    const mobile = document.getElementById('reg-mobile').value;
    const mpin = document.getElementById('reg-mpin').value;
    const res = await api('/api/v1/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, mobile, mpin }),
    });
    await handleAuthSuccess(res, `Account created! ₹500 Welcome Bonus added.`);
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  await api('/api/v1/auth/logout', { method: 'POST' }).catch(() => {});
  state.token = '';
  localStorage.removeItem('sara_player_token');
  await loadBootstrap();
  switchView('home');
  showToast('Logged out');
});

document.getElementById('bank-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api('/api/v1/account/bank', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        upiId: document.getElementById('acc-upi').value,
        accountNo: document.getElementById('acc-no').value,
      }),
    });
    showToast('Payout details saved');
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('bids-status-filter').addEventListener('change', refreshWallet);

async function init() {
  updateClock();
  setInterval(updateClock, 1000);
  renderFaqs();
  await loadBootstrap();
  await loadMarketsAndSlots();
}

init();

const express = require('express');
const path = require('path');
const { PlatformStore } = require('./engine/store');
const {
  PANNA_MASTER,
  RED_JODIS,
  expandMotor,
  expandByAnk,
  expandOddEven,
  expandJodiFamily,
  expandCycleJodi,
  getAnk,
  isValidPanna,
} = require('./engine/matka');

const app = express();
const PORT = process.env.PORT || 3000;
const store = new PlatformStore();

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function getPlayer(req) {
  const token = req.headers['x-player-token'];
  return store.getUserFromToken(token);
}

// --- Health & Public Bootstrap ---
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', pannaMasterCount: PANNA_MASTER.length, timestamp: new Date().toISOString() });
});

app.get('/api/v1/bootstrap', (req, res) => {
  const user = getPlayer(req);
  res.json({
    user: store.sanitizeUser(user),
    wallet: user ? store.getWalletSnapshot(user.id) : null,
    gameRates: store.gameRates,
    settings: store.settings,
    redJodis: Array.from(RED_JODIS),
    pannaMasterCount: PANNA_MASTER.length,
  });
});

// --- Player Auth & Account ---
app.post('/api/v1/auth/register', (req, res) => {
  try {
    const out = store.registerPlayer(req.body || {});
    return res.status(201).json(out);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/auth/login', (req, res) => {
  try {
    const out = store.loginPlayer(req.body || {});
    return res.json(out);
  } catch (err) {
    return res.status(401).json({ error: err.message });
  }
});

app.post('/api/v1/auth/logout', (req, res) => {
  const token = req.headers['x-player-token'];
  if (token) store.sessions.delete(token);
  res.json({ ok: true });
});

app.put('/api/v1/account/bank', (req, res) => {
  const user = getPlayer(req);
  if (!user) return res.status(401).json({ error: 'Please login first' });
  const { accountHolder, accountNo, ifsc, upiId } = req.body || {};
  user.bank = {
    accountHolder: accountHolder || user.bank.accountHolder,
    accountNo: accountNo ?? user.bank.accountNo,
    ifsc: ifsc ?? user.bank.ifsc,
    upiId: upiId ?? user.bank.upiId,
  };
  return res.json({ user: store.sanitizeUser(user) });
});

// --- Public Markets & Charts ---
app.get('/api/v1/markets', (req, res) => {
  const { category, status, q } = req.query;
  let list = store.markets;
  if (category && category !== 'ALL') list = list.filter((m) => m.category === String(category).toUpperCase());
  if (status && status !== 'ALL') list = list.filter((m) => m.status === String(status).toUpperCase());
  if (q) {
    const term = String(q).trim().toLowerCase();
    list = list.filter((m) => m.name.toLowerCase().includes(term));
  }
  res.json({ markets: list, updatedAt: new Date().toISOString() });
});

app.get('/api/v1/charts/:slug', (req, res) => {
  const market = store.markets.find((m) => m.slug === req.params.slug);
  if (!market) return res.status(404).json({ error: 'Market not found' });
  return res.json({ market, weeks: store.charts.get(market.slug) || [] });
});

app.get('/api/v1/starline', (_req, res) => {
  res.json({ slots: store.starline, updatedAt: new Date().toISOString() });
});

app.get('/api/v1/jackpot', (_req, res) => {
  res.json({ slots: store.jackpot, updatedAt: new Date().toISOString() });
});

// --- Helper / Bulk Bet Expansion ---
app.post('/api/v1/helpers/expand', (req, res) => {
  const { tool, input, subtype } = req.body || {};
  let picks = [];
  if (tool === 'MOTOR') picks = expandMotor(input, subtype || 'SP');
  else if (tool === 'BY_ANK') picks = expandByAnk(input, subtype || 'SP');
  else if (tool === 'ODD_EVEN') picks = expandOddEven(input);
  else if (tool === 'JODI_FAMILY') picks = expandJodiFamily(input);
  else if (tool === 'CYCLE_JODI') picks = expandCycleJodi(input);
  else return res.status(400).json({ error: 'Unknown helper tool' });
  return res.json({ tool, picks, count: picks.length });
});

app.get('/api/v1/pannas/suggest', (req, res) => {
  const q = String(req.query.q || '').trim();
  const type = String(req.query.type || '').toUpperCase();
  const matches = PANNA_MASTER.filter((item) => {
    if (type && item.type !== type) return false;
    return q ? item.panna.startsWith(q) : true;
  }).slice(0, 20);
  res.json({ matches });
});

// --- Player-Scoped Betting & Wallet ---
app.get('/api/v1/bets', (req, res) => {
  const user = getPlayer(req);
  if (!user) return res.status(401).json({ error: 'Please login to view your bids' });
  const { status } = req.query;
  let list = store.bets.filter((b) => b.userId === user.id);
  if (status && status !== 'ALL') list = list.filter((b) => b.status === String(status).toUpperCase());
  return res.json({ bets: list });
});

app.post('/api/v1/bets', (req, res) => {
  try {
    const user = getPlayer(req);
    if (!user) return res.status(401).json({ error: 'Please login to place a bet' });
    const result = store.placeBets(user.id, req.body || {});
    return res.status(201).json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.get('/api/v1/wallet', (req, res) => {
  const user = getPlayer(req);
  if (!user) return res.status(401).json({ error: 'Please login to view wallet' });
  return res.json({
    user: store.sanitizeUser(user),
    wallet: store.getWalletSnapshot(user.id),
    ledger: store.ledger.filter((l) => l.userId === user.id),
    deposits: store.deposits.filter((d) => d.userId === user.id),
    withdrawals: store.withdrawals.filter((w) => w.userId === user.id),
  });
});

app.post('/api/v1/wallet/deposit', (req, res) => {
  try {
    const user = getPlayer(req);
    if (!user) return res.status(401).json({ error: 'Please login first' });
    const dep = store.createDeposit(user.id, req.body || {});
    return res.status(201).json({ deposit: dep, wallet: store.getWalletSnapshot(user.id) });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/wallet/withdraw', (req, res) => {
  try {
    const user = getPlayer(req);
    if (!user) return res.status(401).json({ error: 'Please login first' });
    const wd = store.createWithdrawal(user.id, req.body || {});
    return res.status(201).json({ withdrawal: wd, wallet: store.getWalletSnapshot(user.id) });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// --- Dedicated Admin Operations ---
app.get('/api/v1/admin/overview', (_req, res) => {
  const users = Array.from(store.users.values()).map((u) => ({
    ...store.sanitizeUser(u),
    wallet: store.getWalletSnapshot(u.id),
    bidCount: store.bets.filter((b) => b.userId === u.id).length,
  }));
  res.json({
    summary: store.getExecutiveSummary(),
    users,
    bets: store.bets,
    deposits: store.deposits,
    withdrawals: store.withdrawals,
    auditLog: store.auditLog,
    markets: store.markets,
  });
});

app.post('/api/v1/admin/users/:id/adjust', (req, res) => {
  try {
    const wallet = store.adminAdjustWallet({
      userId: req.params.id,
      amount: req.body?.amount,
      note: req.body?.note,
    });
    return res.json({ wallet });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/admin/users/:id/toggle-status', (req, res) => {
  try {
    return res.json({ user: store.toggleUserStatus(req.params.id) });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.get('/api/v1/admin/risk/:slug', (req, res) => {
  try {
    return res.json(store.getRiskReport(req.params.slug));
  } catch (err) {
    return res.status(404).json({ error: err.message });
  }
});

app.post('/api/v1/admin/results/preview', (req, res) => {
  const { panna } = req.body || {};
  if (!isValidPanna(panna)) {
    return res.status(400).json({ valid: false, error: 'Not one of the 220 valid Matka pannas' });
  }
  return res.json({ valid: true, panna, ank: getAnk(panna) });
});

app.post('/api/v1/admin/results/declare', (req, res) => {
  try {
    return res.json(store.declareResult(req.body || {}));
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/admin/results/revert', (req, res) => {
  try {
    return res.json(store.revertResult(req.body || {}));
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/admin/deposits/:id/approve', (req, res) => {
  try {
    return res.json({ deposit: store.approveDeposit(req.params.id) });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/admin/deposits/:id/reject', (req, res) => {
  try {
    return res.json({ deposit: store.rejectDeposit(req.params.id) });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/admin/withdrawals/:id/pay', (req, res) => {
  try {
    return res.json({ withdrawal: store.markWithdrawalPaid(req.params.id, req.body?.payoutUtr) });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.post('/api/v1/admin/withdrawals/:id/reject', (req, res) => {
  try {
    return res.json({ withdrawal: store.rejectWithdrawal(req.params.id) });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Sara777-Model Matka Platform running at http://localhost:${PORT}`);
});

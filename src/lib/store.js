import {
  MARKETS,
  STARLINE_SLOTS,
  JACKPOT_SLOTS,
} from './markets';
import {
  DEFAULT_GAME_RATES,
  RED_JODIS,
  getAnk,
  isValidPanna,
  getPannaInfo,
  computeWinAmount,
} from './matka';
import { getSupabaseAdmin, isSupabaseConfigured } from './supabase';
import { sendAquaSmsOtp } from './aquasms';
import crypto from 'node:crypto';

// Temporary master OTP for testing while SMS delivery (DLT) is not working.
// Set MASTER_OTP=1234 in the environment to enable it; remove the variable to disable.
function masterOtp() {
  const v = String(process.env.MASTER_OTP || '').trim();
  return /^\d{4}$/.test(v) ? v : '';
}

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

function getSigningSecret() {
  return process.env.SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'sara777-serverless-secret-2026';
}

function signSessionToken(payload) {
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', getSigningSecret()).update(body).digest('base64url');
  if (sig !== expected) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

class PlatformStore {
  constructor() {
    this.users = new Map();
    this.mobileToUserId = new Map();
    this.sessions = new Map(); // token -> userId
    this.adminSessions = new Set(); // admin tokens
    this.otpStore = new Map(); // mobile -> { otp, expiresAt, lastSentAt, attempts }
    this.wallets = new Map(); // userId -> { mainBalance, depositBalance, version }
    this.ledger = [];
    this.deposits = [];
    this.withdrawals = [];
    this.usedUtrs = new Set(['433910294812']);

    // Seed demo player account
    const demoUser = this.createUserRecord({
      id: 'USR-1001',
      mobile: '9876543210',
      username: 'Ashish Tripathi',
      mpin: '1234',
      initialMain: 5000,
      initialDeposit: 500,
    });
    this.demoUserId = demoUser.id;

    this.deposits.push({
      id: 'DEP-1001',
      userId: demoUser.id,
      username: demoUser.username,
      amount: 2000,
      method: 'UPI_AUTO',
      utrNumber: '433910294812',
      status: 'APPROVED',
      approvedBy: 'SYSTEM_WEBHOOK',
      createdAt: new Date(Date.now() - 7200 * 1000).toISOString(),
    });

    this.markets = MARKETS.map((m, idx) => ({
      ...m,
      windowState:
        m.status === 'CLOSED'
          ? 'MARKET_CLOSED'
          : idx % 2 === 0
            ? 'OPEN_RUNNING'
            : 'OPEN_CLOSED',
      cutoffMin: 5,
    }));

    this.starline = STARLINE_SLOTS.map((s) => ({ ...s }));
    this.jackpot = JACKPOT_SLOTS.map((s) => ({ ...s }));
    this.gameRates = { ...DEFAULT_GAME_RATES };

    this.charts = new Map();
    this.markets.forEach((m) => {
      // No made-up history: charts show only results the admin declares.
      this.charts.set(m.slug, []);
    });

    this.bets = [
      {
        id: 'BID-DEMO01',
        userId: demoUser.id,
        username: demoUser.username,
        marketSlug: 'kalyan',
        marketName: 'KALYAN',
        session: 'OPEN',
        betType: 'SINGLE_DIGIT',
        pick: '4',
        stake: 100,
        potentialWin: 950,
        status: 'PENDING',
        wonAmount: 0,
        settledSession: null,
        createdAt: new Date(Date.now() - 1800 * 1000).toISOString(),
      },
      {
        id: 'BID-DEMO02',
        userId: demoUser.id,
        username: demoUser.username,
        marketSlug: 'kalyan',
        marketName: 'KALYAN',
        session: 'OPEN',
        betType: 'SP',
        pick: '130',
        stake: 50,
        potentialWin: 7000,
        status: 'PENDING',
        wonAmount: 0,
        settledSession: null,
        createdAt: new Date(Date.now() - 1600 * 1000).toISOString(),
      },
    ];

    this.auditLog = [
      {
        id: 'AUD-INIT01',
        actor: 'SUPER_ADMIN',
        action: 'SYSTEM_BOOT',
        target: 'PLATFORM',
        details: 'Initialized 220-panna master, 18 markets, and multi-player wallet ledger',
        createdAt: new Date().toISOString(),
      },
    ];

    this.settings = {
      minDeposit: 500,
      minWithdrawal: 500,
      minBid: 10,
      maxBid: 10000,
      activeUpiId: 'sara777.ops@icici',
      whatsappSupport: '+91-98765-00777',
      noticeText: 'Instant Auto-UPI Deposits & 5-Second Settlement Active. Play Responsibly (18+).',
      apkVersion: '2.0.4',
    };
  }

  createUserRecord({ id, mobile, username, mpin, initialMain = 0, initialDeposit = 0 }) {
    const userId = id || uid('USR');
    const user = {
      id: userId,
      mobile: String(mobile).trim(),
      username: String(username).trim(),
      mpin: String(mpin).trim(),
      status: 'ACTIVE',
      lang: 'EN',
      bank: {
        accountHolder: String(username).trim(),
        accountNo: '',
        ifsc: '',
        upiId: `${String(mobile).trim()}@upi`,
      },
      createdAt: new Date().toISOString(),
    };
    this.users.set(userId, user);
    this.mobileToUserId.set(user.mobile, userId);
    this.wallets.set(userId, {
      userId,
      mainBalance: initialMain,
      depositBalance: initialDeposit,
      version: 1,
    });
    if (initialMain + initialDeposit > 0) {
      this.ledger.unshift({
        id: uid('TXN'),
        userId,
        type: 'DEPOSIT',
        amount: initialMain + initialDeposit,
        balanceAfter: initialMain + initialDeposit,
        refId: 'WELCOME',
        note: 'Initial Account Balance',
        createdAt: new Date().toISOString(),
      });
    }
    return user;
  }

  registerPlayer({ mobile, username, mpin }) {
    const cleanMobile = String(mobile || '').replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanMobile)) {
      throw new Error('Enter a valid 10-digit mobile number');
    }
    if (!username || String(username).trim().length < 2) {
      throw new Error('Enter your full name');
    }
    if (!/^\d{4}$/.test(String(mpin || ''))) {
      throw new Error('MPIN must be exactly 4 digits');
    }
    if (this.mobileToUserId.has(cleanMobile)) {
      throw new Error('Mobile number already registered. Please login.');
    }
    const user = this.createUserRecord({
      mobile: cleanMobile,
      username,
      mpin,
      initialMain: 0,
      initialDeposit: 500, // Welcome demo bonus
    });
    const token = signSessionToken({
      role: 'PLAYER',
      userId: user.id,
      mobile: user.mobile,
      username: user.username,
    });
    this.sessions.set(token, user.id);
    this.syncSupabase('players', {
      id: user.id,
      mobile: user.mobile,
      username: user.username,
      mpin: user.mpin,
      status: user.status,
      lang: user.lang,
      bank: user.bank,
    });
    const w = this.getWalletSnapshot(user.id);
    this.syncSupabase('wallets', {
      user_id: user.id,
      main_balance: w.mainBalance,
      deposit_balance: w.depositBalance,
      version: w.version,
    });
    return { token, user: this.sanitizeUser(user), wallet: w };
  }

  async sendLoginOtp({ mobile }) {
    const cleanMobile = String(mobile || '').replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanMobile)) {
      throw new Error('Enter a valid 10-digit mobile number');
    }
    const now = Date.now();
    let existing = this.otpStore.get(cleanMobile);

    const sb = getSupabaseAdmin();
    if (!existing && sb) {
      const { data } = await sb.from('otp_codes').select('*').eq('mobile', cleanMobile).maybeSingle();
      if (data) {
        existing = {
          otp: data.otp,
          expiresAt: new Date(data.expires_at).getTime(),
          lastSentAt: new Date(data.last_sent_at).getTime(),
          attempts: data.attempts || 0,
        };
      }
    }

    if (existing && now - existing.lastSentAt < 30_000) {
      const waitSec = Math.ceil((30_000 - (now - existing.lastSentAt)) / 1000);
      throw new Error(`Please wait ${waitSec}s before requesting another OTP`);
    }

    const otp = String(crypto.randomInt(1000, 10000));
    let gateway;
    try {
      gateway = await sendAquaSmsOtp(cleanMobile, otp);
      console.log(`[OTP] AquaSMS accepted SMS to ${cleanMobile.slice(0, 2)}******${cleanMobile.slice(-2)}: ${gateway.gatewayResponse}`);
    } catch (err) {
      console.error(`[OTP] AquaSMS failed for ${cleanMobile.slice(0, 2)}******${cleanMobile.slice(-2)}: ${err.message}`);
      // Temporary: while MASTER_OTP is set, let login continue even if the SMS gateway fails.
      if (!masterOtp()) throw new Error('Could not send OTP SMS right now. Please try again in a minute.');
      gateway = { gatewayResponse: 'sms-failed-master-otp-enabled' };
    }

    const record = {
      otp,
      expiresAt: now + 5 * 60_000,
      lastSentAt: now,
      attempts: 0,
    };
    this.otpStore.set(cleanMobile, record);

    if (sb) {
      await sb.from('otp_codes').upsert({
        mobile: cleanMobile,
        otp,
        expires_at: new Date(record.expiresAt).toISOString(),
        last_sent_at: new Date(record.lastSentAt).toISOString(),
        attempts: 0,
      });
    }

    const isExisting = this.mobileToUserId.has(cleanMobile);
    return { ok: true, mobile: cleanMobile, isExisting, expiresInSec: 300, gateway: gateway.gatewayResponse };
  }

  async verifyLoginOtp({ mobile, otp, username, mpin }) {
    const cleanMobile = String(mobile || '').replace(/\D/g, '');
    const cleanOtp = String(otp || '').trim();
    let record = this.otpStore.get(cleanMobile);

    const sb = getSupabaseAdmin();
    if (!record && sb) {
      const { data } = await sb.from('otp_codes').select('*').eq('mobile', cleanMobile).maybeSingle();
      if (data) {
        record = {
          otp: data.otp,
          expiresAt: new Date(data.expires_at).getTime(),
          lastSentAt: new Date(data.last_sent_at).getTime(),
          attempts: data.attempts || 0,
        };
      }
    }

    if (!/^\d{4}$/.test(cleanOtp)) throw new Error('Enter the 4-digit OTP sent to your mobile.');
    const usedMasterOtp = Boolean(masterOtp()) && cleanOtp === masterOtp();
    if (usedMasterOtp) {
      console.warn(`[OTP] MASTER_OTP used for ${cleanMobile.slice(0, 2)}******${cleanMobile.slice(-2)}`);
    } else {
      if (!record) throw new Error('No active OTP found. Please request a new OTP.');
      if (Date.now() > record.expiresAt) {
        this.otpStore.delete(cleanMobile);
        if (sb) await sb.from('otp_codes').delete().eq('mobile', cleanMobile);
        throw new Error('OTP expired. Please request a new OTP.');
      }
      record.attempts += 1;
      if (record.attempts > 5) {
        this.otpStore.delete(cleanMobile);
        if (sb) await sb.from('otp_codes').delete().eq('mobile', cleanMobile);
        throw new Error('Too many wrong OTP attempts. Please request a new OTP.');
      }
      if (record.otp !== cleanOtp) {
        if (sb) await sb.from('otp_codes').update({ attempts: record.attempts }).eq('mobile', cleanMobile);
        throw new Error('Invalid 4-digit OTP. Please check your SMS and try again.');
      }
    }

    this.otpStore.delete(cleanMobile);
    if (sb) await sb.from('otp_codes').delete().eq('mobile', cleanMobile);

    let userId = this.mobileToUserId.get(cleanMobile);
    let isNewUser = false;
    let user;

    if (userId) {
      user = this.users.get(userId);
      if (user.status === 'BLOCKED') throw new Error('Account is blocked by Admin.');
    } else {
      isNewUser = true;
      const finalName = String(username || '').trim() || `Player ${cleanMobile.slice(-4)}`;
      const finalMpin = /^\d{4}$/.test(String(mpin || '')) ? String(mpin) : String(crypto.randomInt(1000, 10000));
      user = this.createUserRecord({
        mobile: cleanMobile,
        username: finalName,
        mpin: finalMpin,
        initialMain: 0,
        initialDeposit: 500,
      });
      this.syncSupabase('players', {
        id: user.id,
        mobile: user.mobile,
        username: user.username,
        mpin: user.mpin,
        status: user.status,
        lang: user.lang,
        bank: user.bank,
      });
      const wNew = this.getWalletSnapshot(user.id);
      this.syncSupabase('wallets', {
        user_id: user.id,
        main_balance: wNew.mainBalance,
        deposit_balance: wNew.depositBalance,
        version: wNew.version,
      });
    }

    const token = signSessionToken({
      role: 'PLAYER',
      userId: user.id,
      mobile: user.mobile,
      username: user.username,
    });
    this.sessions.set(token, user.id);
    return {
      token,
      isNewUser,
      user: this.sanitizeUser(user),
      wallet: this.getWalletSnapshot(user.id),
    };
  }

  loginPlayer({ mobile, mpin }) {
    const cleanMobile = String(mobile || '').replace(/\D/g, '');
    const userId = this.mobileToUserId.get(cleanMobile);
    if (!userId) throw new Error('Account not found. Please register first.');
    const user = this.users.get(userId);
    if (user.status === 'BLOCKED') throw new Error('Account is blocked by Admin.');
    if (user.mpin !== String(mpin || '')) throw new Error('Incorrect 4-digit MPIN.');
    const token = signSessionToken({
      role: 'PLAYER',
      userId: user.id,
      mobile: user.mobile,
      username: user.username,
    });
    this.sessions.set(token, user.id);
    this.syncSupabase('players', {
      id: user.id,
      mobile: user.mobile,
      username: user.username,
      mpin: user.mpin,
      status: user.status,
      lang: user.lang,
      bank: user.bank,
    });
    const w = this.getWalletSnapshot(user.id);
    this.syncSupabase('wallets', {
      user_id: user.id,
      main_balance: w.mainBalance,
      deposit_balance: w.depositBalance,
      version: w.version,
    });
    return { token, user: this.sanitizeUser(user), wallet: w };
  }

  loginAdmin({ username, password }) {
    const expectedUser = process.env.ADMIN_USERNAME || 'admin';
    const expectedPass = process.env.ADMIN_PASSWORD || 'admin@123';
    if (String(username || '').trim() !== expectedUser || String(password || '') !== expectedPass) {
      throw new Error('Invalid Admin username or password');
    }
    const token = signSessionToken({ role: 'SUPER_ADMIN', username: expectedUser });
    this.adminSessions.add(token);
    return { token, admin: { username: expectedUser, role: 'SUPER_ADMIN' } };
  }

  isValidAdminToken(token) {
    if (!token) return false;
    if (this.adminSessions.has(token)) return true;
    const decoded = verifySessionToken(token);
    return Boolean(decoded && decoded.role === 'SUPER_ADMIN');
  }

  syncSupabase(table, row) {
    const sb = getSupabaseAdmin();
    if (!sb) return;
    sb.from(table)
      .upsert(row)
      .then(() => {})
      .catch(() => {});
  }

  getUserFromToken(token) {
    if (!token) return null;
    const memId = this.sessions.get(token);
    if (memId && this.users.has(memId)) return this.users.get(memId);

    const decoded = verifySessionToken(token);
    if (!decoded || decoded.role !== 'PLAYER' || !decoded.userId) return null;

    if (!this.users.has(decoded.userId)) {
      this.createUserRecord({
        id: decoded.userId,
        mobile: decoded.mobile || '0000000000',
        username: decoded.username || 'Player',
        mpin: '1234',
        initialMain: 0,
        initialDeposit: 500,
      });
    }
    return this.users.get(decoded.userId) || null;
  }

  sanitizeUser(user) {
    if (!user) return null;
    const { mpin: _mpin, ...safe } = user;
    return safe;
  }

  getWalletSnapshot(userId) {
    const w = this.wallets.get(userId) || { userId, mainBalance: 0, depositBalance: 0, version: 1 };
    return { ...w, totalBalance: w.mainBalance + w.depositBalance };
  }

  recordLedger(userId, type, amount, refId, note) {
    const w = this.wallets.get(userId);
    w.version += 1;
    const entry = {
      id: uid('TXN'),
      userId,
      type,
      amount,
      balanceAfter: w.mainBalance + w.depositBalance,
      refId,
      note,
      createdAt: new Date().toISOString(),
    };
    this.ledger.unshift(entry);
    this.syncSupabase('wallet_ledger', {
      id: entry.id,
      user_id: entry.userId,
      type: entry.type,
      amount: entry.amount,
      balance_after: entry.balanceAfter,
      ref_id: entry.refId,
      note: entry.note,
    });
    this.syncSupabase('wallets', {
      user_id: userId,
      main_balance: w.mainBalance,
      deposit_balance: w.depositBalance,
      version: w.version,
    });
    return entry;
  }

  debitWallet(userId, amount, type, refId, note) {
    const w = this.wallets.get(userId);
    if (!w) throw new Error('Wallet not found');
    if (amount <= 0) throw new Error('Amount must be positive');
    if (w.mainBalance + w.depositBalance < amount) {
      throw new Error('Insufficient wallet balance');
    }
    let remaining = amount;
    if (w.depositBalance > 0) {
      const fromDep = Math.min(w.depositBalance, remaining);
      w.depositBalance -= fromDep;
      remaining -= fromDep;
    }
    if (remaining > 0) {
      w.mainBalance -= remaining;
    }
    return this.recordLedger(userId, type, -amount, refId, note);
  }

  creditWallet(userId, amount, type, refId, note, toDeposit = false) {
    const w = this.wallets.get(userId);
    if (!w) throw new Error('Wallet not found');
    if (amount <= 0) throw new Error('Amount must be positive');
    if (toDeposit) w.depositBalance += amount;
    else w.mainBalance += amount;
    return this.recordLedger(userId, type, amount, refId, note);
  }

  validateBetInput(market, session, betType, pick, stake) {
    if (!market) throw new Error('Market not found');
    if (market.windowState === 'MARKET_CLOSED') {
      throw new Error(`${market.name} is currently closed for betting`);
    }
    if (
      market.windowState === 'OPEN_CLOSED' &&
      (session === 'OPEN' || ['JODI', 'RED_BRACKET', 'HALF_SANGAM', 'FULL_SANGAM'].includes(betType))
    ) {
      throw new Error(`Open session & Jodi/Sangam bets are locked for ${market.name}`);
    }
    const amt = Number(stake);
    if (Number.isNaN(amt) || amt < this.settings.minBid || amt > this.settings.maxBid) {
      throw new Error(`Stake must be between ₹${this.settings.minBid} and ₹${this.settings.maxBid}`);
    }

    const cleanPick = String(pick).trim();
    if (betType === 'SINGLE_DIGIT') {
      if (!/^[0-9]$/.test(cleanPick)) throw new Error('Single Digit must be 0–9');
    } else if (betType === 'JODI') {
      if (!/^[0-9]{2}$/.test(cleanPick)) throw new Error('Jodi must be 00–99');
    } else if (betType === 'RED_BRACKET') {
      if (!RED_JODIS.has(cleanPick)) throw new Error('Pick must be one of the 20 Red Bracket Jodis');
    } else if (betType === 'SP' || betType === 'DP' || betType === 'TP') {
      const info = getPannaInfo(cleanPick);
      if (!info || info.type !== betType) throw new Error(`Invalid ${betType} panna: ${cleanPick}`);
    } else if (betType === 'HALF_SANGAM') {
      const parts = cleanPick.split('-');
      if (parts.length !== 2) throw new Error('Half Sangam format: Panna-Ank or Ank-Panna');
      const [a, b] = parts;
      const valid = (isValidPanna(a) && /^[0-9]$/.test(b)) || (/^[0-9]$/.test(a) && isValidPanna(b));
      if (!valid) throw new Error('Invalid Half Sangam combination');
    } else if (betType === 'FULL_SANGAM') {
      const parts = cleanPick.split('-');
      if (parts.length !== 2 || !isValidPanna(parts[0]) || !isValidPanna(parts[1])) {
        throw new Error('Full Sangam format: OpenPanna-ClosePanna');
      }
    } else {
      throw new Error(`Unsupported bet type: ${betType}`);
    }
  }

  placeBets(userId, { marketSlug, session = 'OPEN', betType, picks, stake }) {
    const user = this.users.get(userId);
    if (!user) throw new Error('Please login to place a bet');
    if (user.status === 'BLOCKED') throw new Error('Account is blocked');

    const market = this.markets.find((m) => m.slug === marketSlug);
    if (!Array.isArray(picks) || picks.length === 0) throw new Error('At least one pick is required');
    const rate = this.gameRates[betType];
    if (!rate) throw new Error('Invalid bet type');

    picks.forEach((p) => this.validateBetInput(market, session, betType, p, stake));

    const totalStake = Number(stake) * picks.length;
    const batchId = uid('BATCH');
    this.debitWallet(userId, totalStake, 'BID', batchId, `${market.name} (${betType}) x${picks.length} @ ₹${stake}`);

    const created = picks.map((p) => {
      const bet = {
        id: uid('BID'),
        userId,
        username: user.username,
        marketSlug: market.slug,
        marketName: market.name,
        session: ['JODI', 'RED_BRACKET', 'HALF_SANGAM', 'FULL_SANGAM'].includes(betType) ? 'OPEN' : session,
        betType,
        pick: String(p).trim(),
        stake: Number(stake),
        potentialWin: computeWinAmount(stake, rate),
        status: 'PENDING',
        wonAmount: 0,
        settledSession: null,
        createdAt: new Date().toISOString(),
      };
      this.bets.unshift(bet);
      this.syncSupabase('bets', {
        id: bet.id,
        user_id: bet.userId,
        username: bet.username,
        market_slug: bet.marketSlug,
        market_name: bet.marketName,
        session: bet.session,
        bet_type: bet.betType,
        pick: bet.pick,
        stake: bet.stake,
        potential_win: bet.potentialWin,
        status: bet.status,
        won_amount: bet.wonAmount,
      });
      return bet;
    });

    return { bets: created, totalStake, wallet: this.getWalletSnapshot(userId) };
  }

  createDeposit(userId, { amount, method = 'MANUAL_QR', utrNumber }) {
    const user = this.users.get(userId);
    if (!user) throw new Error('Please login first');
    const amt = Number(amount);
    if (Number.isNaN(amt) || amt < this.settings.minDeposit) {
      throw new Error(`Minimum deposit is ₹${this.settings.minDeposit}`);
    }

    if (method === 'MANUAL_QR') {
      const utr = String(utrNumber || '').trim();
      if (!/^\d{12}$/.test(utr)) throw new Error('Manual QR deposit requires a valid 12-digit UTR number');
      if (this.usedUtrs.has(utr)) throw new Error('Duplicate UTR number rejected');
      this.usedUtrs.add(utr);
      const dep = {
        id: uid('DEP'),
        userId,
        username: user.username,
        amount: amt,
        method,
        utrNumber: utr,
        status: 'PENDING',
        approvedBy: null,
        createdAt: new Date().toISOString(),
      };
      this.deposits.unshift(dep);
      return dep;
    }

    const utr = String(Math.floor(100000000000 + Math.random() * 899999999999));
    this.usedUtrs.add(utr);
    const dep = {
      id: uid('DEP'),
      userId,
      username: user.username,
      amount: amt,
      method: 'UPI_AUTO',
      utrNumber: utr,
      status: 'APPROVED',
      approvedBy: 'AUTO_UPI_WEBHOOK',
      createdAt: new Date().toISOString(),
    };
    this.deposits.unshift(dep);
    this.creditWallet(userId, amt, 'DEPOSIT', dep.id, `Auto UPI Deposit (UTR ${utr})`, true);
    return dep;
  }

  approveDeposit(depositId, adminActor = 'FINANCE_OPS') {
    const dep = this.deposits.find((d) => d.id === depositId);
    if (!dep) throw new Error('Deposit not found');
    if (dep.status !== 'PENDING') throw new Error('Deposit already processed');
    dep.status = 'APPROVED';
    dep.approvedBy = adminActor;
    this.creditWallet(dep.userId, dep.amount, 'DEPOSIT', dep.id, `Manual UPI Approved (${dep.utrNumber})`, true);
    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: 'APPROVE_DEPOSIT',
      target: dep.id,
      details: `Approved ₹${dep.amount} for ${dep.username} (UTR: ${dep.utrNumber})`,
      createdAt: new Date().toISOString(),
    });
    return dep;
  }

  rejectDeposit(depositId, adminActor = 'FINANCE_OPS') {
    const dep = this.deposits.find((d) => d.id === depositId);
    if (!dep) throw new Error('Deposit not found');
    if (dep.status !== 'PENDING') throw new Error('Deposit already processed');
    dep.status = 'REJECTED';
    dep.approvedBy = adminActor;
    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: 'REJECT_DEPOSIT',
      target: dep.id,
      details: `Rejected ₹${dep.amount} for ${dep.username}`,
      createdAt: new Date().toISOString(),
    });
    return dep;
  }

  createWithdrawal(userId, { amount, method = 'UPI' }) {
    const user = this.users.get(userId);
    if (!user) throw new Error('Please login first');
    const w = this.wallets.get(userId);
    const amt = Number(amount);
    if (Number.isNaN(amt) || amt < this.settings.minWithdrawal) {
      throw new Error(`Minimum withdrawal is ₹${this.settings.minWithdrawal}`);
    }
    if (w.mainBalance < amt) {
      throw new Error(`Withdrawable main balance is ₹${w.mainBalance}. Deposit balance requires 1x play-through.`);
    }
    const wd = {
      id: uid('WDR'),
      userId,
      username: user.username,
      amount: amt,
      method,
      destination: method === 'BANK' ? user.bank.accountNo || 'Bank Not Set' : user.bank.upiId,
      status: 'PENDING',
      payoutUtr: null,
      processedBy: null,
      createdAt: new Date().toISOString(),
    };
    w.mainBalance -= amt;
    this.recordLedger(userId, 'WITHDRAW', -amt, wd.id, `Withdrawal request (${wd.destination})`);
    this.withdrawals.unshift(wd);
    return wd;
  }

  markWithdrawalPaid(wdId, payoutUtr, adminActor = 'FINANCE_OPS') {
    const wd = this.withdrawals.find((w) => w.id === wdId);
    if (!wd) throw new Error('Withdrawal not found');
    if (wd.status !== 'PENDING') throw new Error('Withdrawal already processed');
    wd.status = 'PAID';
    wd.payoutUtr = payoutUtr || String(Math.floor(100000000000 + Math.random() * 899999999999));
    wd.processedBy = adminActor;
    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: 'MARK_PAID_WITHDRAWAL',
      target: wd.id,
      details: `Paid ₹${wd.amount} to ${wd.username} (UTR: ${wd.payoutUtr})`,
      createdAt: new Date().toISOString(),
    });
    return wd;
  }

  rejectWithdrawal(wdId, adminActor = 'FINANCE_OPS') {
    const wd = this.withdrawals.find((w) => w.id === wdId);
    if (!wd) throw new Error('Withdrawal not found');
    if (wd.status !== 'PENDING') throw new Error('Withdrawal already processed');
    wd.status = 'REJECTED';
    wd.processedBy = adminActor;
    this.creditWallet(wd.userId, wd.amount, 'REFUND', wd.id, `Withdrawal rejected refund (${wd.id})`, false);
    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: 'REJECT_WITHDRAWAL',
      target: wd.id,
      details: `Rejected ₹${wd.amount} and refunded ${wd.username}`,
      createdAt: new Date().toISOString(),
    });
    return wd;
  }

  declareResult({ marketSlug, session, panna, adminActor = 'RESULT_OPS' }) {
    const market = this.markets.find((m) => m.slug === marketSlug);
    if (!market) throw new Error('Market not found');
    if (!isValidPanna(panna)) throw new Error(`Invalid Matka Panna: ${panna}`);

    const ank = getAnk(panna);
    let settledCount = 0;
    let totalPayout = 0;

    if (session === 'OPEN') {
      market.openPanna = panna;
      market.jodi = `${ank}*`;
      market.closePanna = '***';
      market.status = 'LIVE';
      market.windowState = 'OPEN_CLOSED';

      this.bets.forEach((bet) => {
        if (bet.marketSlug !== marketSlug || bet.status !== 'PENDING') return;
        if (bet.session !== 'OPEN' || !['SINGLE_DIGIT', 'SP', 'DP', 'TP'].includes(bet.betType)) return;
        const won =
          (bet.betType === 'SINGLE_DIGIT' && bet.pick === String(ank)) ||
          (['SP', 'DP', 'TP'].includes(bet.betType) && bet.pick === panna);

        bet.settledSession = 'OPEN';
        if (won) {
          bet.status = 'WON';
          bet.wonAmount = bet.potentialWin;
          totalPayout += bet.wonAmount;
          this.creditWallet(bet.userId, bet.wonAmount, 'WIN', bet.id, `Win: ${market.name} OPEN ${bet.betType} (${bet.pick})`);
        } else {
          bet.status = 'LOST';
        }
        settledCount += 1;
      });
    } else if (session === 'CLOSE') {
      if (!isValidPanna(market.openPanna)) throw new Error('Open Panna must be declared before Close Panna');
      const openAnk = getAnk(market.openPanna);
      const jodi = `${openAnk}${ank}`;
      market.closePanna = panna;
      market.jodi = jodi;
      market.status = 'CLOSED';
      market.windowState = 'MARKET_CLOSED';

      this.bets.forEach((bet) => {
        if (bet.marketSlug !== marketSlug || bet.status !== 'PENDING') return;
        let won = false;
        if (bet.session === 'CLOSE' && ['SINGLE_DIGIT', 'SP', 'DP', 'TP'].includes(bet.betType)) {
          won =
            (bet.betType === 'SINGLE_DIGIT' && bet.pick === String(ank)) ||
            (['SP', 'DP', 'TP'].includes(bet.betType) && bet.pick === panna);
          bet.settledSession = 'CLOSE';
        } else if (bet.betType === 'JODI') {
          won = bet.pick === jodi;
          bet.settledSession = 'CLOSE';
        } else if (bet.betType === 'RED_BRACKET') {
          won = bet.pick === jodi && RED_JODIS.has(jodi);
          bet.settledSession = 'CLOSE';
        } else if (bet.betType === 'HALF_SANGAM') {
          won = bet.pick === `${market.openPanna}-${ank}` || bet.pick === `${openAnk}-${panna}`;
          bet.settledSession = 'CLOSE';
        } else if (bet.betType === 'FULL_SANGAM') {
          won = bet.pick === `${market.openPanna}-${panna}`;
          bet.settledSession = 'CLOSE';
        } else {
          return;
        }

        if (won) {
          bet.status = 'WON';
          bet.wonAmount = bet.potentialWin;
          totalPayout += bet.wonAmount;
          this.creditWallet(bet.userId, bet.wonAmount, 'WIN', bet.id, `Win: ${market.name} CLOSE ${bet.betType} (${bet.pick})`);
        } else {
          bet.status = 'LOST';
        }
        settledCount += 1;
      });
    } else {
      throw new Error('Session must be OPEN or CLOSE');
    }

    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: `DECLARE_${session}`,
      target: market.name,
      details: `Panna ${panna} (Ank ${ank}) | Settled ${settledCount} bids | Payout ₹${totalPayout}`,
      createdAt: new Date().toISOString(),
    });

    return { market, settledCount, totalPayout };
  }

  revertResult({ marketSlug, session, adminActor = 'SUPER_ADMIN' }) {
    const market = this.markets.find((m) => m.slug === marketSlug);
    if (!market) throw new Error('Market not found');

    let revertedCount = 0;
    let reversedAmount = 0;

    this.bets.forEach((bet) => {
      if (bet.marketSlug !== marketSlug || bet.settledSession !== session || bet.status === 'PENDING') return;
      if (bet.status === 'WON' && bet.wonAmount > 0) {
        const w = this.wallets.get(bet.userId);
        w.mainBalance = Math.max(0, w.mainBalance - bet.wonAmount);
        this.recordLedger(bet.userId, 'REVERT', -bet.wonAmount, bet.id, `Reverted WIN credit for ${market.name} ${session}`);
        reversedAmount += bet.wonAmount;
      }
      bet.status = 'PENDING';
      bet.wonAmount = 0;
      bet.settledSession = null;
      revertedCount += 1;
    });

    if (session === 'CLOSE') {
      const openAnk = isValidPanna(market.openPanna) ? getAnk(market.openPanna) : '*';
      market.closePanna = '***';
      market.jodi = `${openAnk}*`;
      market.status = 'LIVE';
      market.windowState = 'OPEN_CLOSED';
    } else if (session === 'OPEN') {
      market.openPanna = '***';
      market.jodi = '**';
      market.closePanna = '***';
      market.status = 'UPCOMING';
      market.windowState = 'OPEN_RUNNING';
    }

    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: `REVERT_${session}`,
      target: market.name,
      details: `Reverted ${revertedCount} bids | Debited ₹${reversedAmount}`,
      createdAt: new Date().toISOString(),
    });

    return { market, revertedCount, reversedAmount };
  }

  getRiskReport(marketSlug) {
    const market = this.markets.find((m) => m.slug === marketSlug);
    if (!market) throw new Error('Market not found');

    const digitExposure = Array.from({ length: 10 }, (_, d) => ({
      digit: String(d),
      totalStake: 0,
      potentialLiability: 0,
      bidCount: 0,
    }));
    const pannaExposureMap = new Map();

    this.bets.forEach((bet) => {
      if (bet.marketSlug !== marketSlug || bet.status !== 'PENDING') return;
      if (bet.betType === 'SINGLE_DIGIT') {
        const slot = digitExposure[Number(bet.pick)];
        if (slot) {
          slot.totalStake += bet.stake;
          slot.potentialLiability += bet.potentialWin;
          slot.bidCount += 1;
        }
      } else if (['SP', 'DP', 'TP'].includes(bet.betType)) {
        const cur = pannaExposureMap.get(bet.pick) || {
          panna: bet.pick,
          type: bet.betType,
          ank: getAnk(bet.pick),
          totalStake: 0,
          potentialLiability: 0,
          bidCount: 0,
        };
        cur.totalStake += bet.stake;
        cur.potentialLiability += bet.potentialWin;
        cur.bidCount += 1;
        pannaExposureMap.set(bet.pick, cur);
      }
    });

    return {
      market,
      totalPendingStake: this.bets
        .filter((b) => b.marketSlug === marketSlug && b.status === 'PENDING')
        .reduce((acc, b) => acc + b.stake, 0),
      digitExposure,
      topPannas: Array.from(pannaExposureMap.values()).sort((a, b) => b.potentialLiability - a.potentialLiability),
    };
  }

  adminAdjustWallet({ userId, amount, note, adminActor = 'SUPER_ADMIN' }) {
    const user = this.users.get(userId);
    if (!user) throw new Error('User not found');
    const amt = Number(amount);
    if (Number.isNaN(amt) || amt === 0) throw new Error('Non-zero amount required');
    if (amt > 0) {
      this.creditWallet(userId, amt, 'ADMIN_ADJ', uid('ADJ'), note || 'Admin Credit', false);
    } else {
      this.debitWallet(userId, Math.abs(amt), 'ADMIN_ADJ', uid('ADJ'), note || 'Admin Debit');
    }
    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: 'ADMIN_WALLET_ADJ',
      target: user.username,
      details: `${amt >= 0 ? '+' : ''}₹${amt} (${note || 'Manual adjustment'})`,
      createdAt: new Date().toISOString(),
    });
    return this.getWalletSnapshot(userId);
  }

  toggleUserStatus(userId, adminActor = 'SUPER_ADMIN') {
    const user = this.users.get(userId);
    if (!user) throw new Error('User not found');
    user.status = user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: 'TOGGLE_USER_STATUS',
      target: user.username,
      details: `Status changed to ${user.status}`,
      createdAt: new Date().toISOString(),
    });
    return this.sanitizeUser(user);
  }

  adminUpdateMarket({ slug, openTime, closeTime, windowState }, adminActor = 'SUPER_ADMIN') {
    const m = this.markets.find((x) => x.slug === slug);
    if (!m) throw new Error('Market not found');
    if (openTime) m.openTime = openTime;
    if (closeTime) m.closeTime = closeTime;
    if (windowState) {
      m.windowState = windowState;
      m.status = windowState === 'MARKET_CLOSED' ? 'CLOSED' : 'LIVE';
    }
    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: 'UPDATE_MARKET',
      target: m.name,
      details: `${m.openTime} - ${m.closeTime} (${m.windowState})`,
      createdAt: new Date().toISOString(),
    });
    return m;
  }

  adminUpdateSettings(payload, adminActor = 'SUPER_ADMIN') {
    const allowed = [
      'minDeposit',
      'minWithdrawal',
      'minBid',
      'maxBid',
      'activeUpiId',
      'whatsappSupport',
      'noticeText',
      'apkVersion',
    ];
    allowed.forEach((k) => {
      if (payload[k] !== undefined) {
        this.settings[k] = typeof this.settings[k] === 'number' ? Number(payload[k]) : String(payload[k]);
      }
    });
    if (payload.gameRates && typeof payload.gameRates === 'object') {
      Object.entries(payload.gameRates).forEach(([k, val]) => {
        if (this.gameRates[k] && val?.winUnit) {
          this.gameRates[k].winUnit = Number(val.winUnit);
        }
      });
    }
    this.auditLog.unshift({
      id: uid('AUD'),
      actor: adminActor,
      action: 'UPDATE_SETTINGS',
      target: 'APP_SETTINGS',
      details: 'Updated app settings / game rates',
      createdAt: new Date().toISOString(),
    });
    return { settings: this.settings, gameRates: this.gameRates };
  }

  getExecutiveSummary() {
    const totalDeposits = this.deposits.filter((d) => d.status === 'APPROVED').reduce((a, b) => a + b.amount, 0);
    const totalWithdrawals = this.withdrawals.filter((w) => w.status === 'PAID').reduce((a, b) => a + b.amount, 0);
    const totalBidCollection = this.bets.reduce((a, b) => a + b.stake, 0);
    const totalWinningPayout = this.bets.filter((b) => b.status === 'WON').reduce((a, b) => a + b.wonAmount, 0);

    return {
      totalDeposits,
      totalWithdrawals,
      totalBidCollection,
      totalWinningPayout,
      netProfitLoss: totalBidCollection - totalWinningPayout,
      activeUsers: Array.from(this.users.values()).filter((u) => u.status === 'ACTIVE').length,
      totalUsers: this.users.size,
      supabaseConnected: isSupabaseConfigured(),
    };
  }
}

function getStore() {
  if (!globalThis.__matkaStore) {
    globalThis.__matkaStore = new PlatformStore();
  }
  return globalThis.__matkaStore;
}

export { PlatformStore, getStore };

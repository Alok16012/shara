async function api(url, options) {
  const res = await fetch(url, options);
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

async function refreshAdmin() {
  const ov = await api('/api/v1/admin/overview');
  const s = ov.summary;
  document.getElementById('adm-deposits').textContent = `₹${s.totalDeposits.toLocaleString('en-IN')}`;
  document.getElementById('adm-withdrawals').textContent = `₹${s.totalWithdrawals.toLocaleString('en-IN')}`;
  document.getElementById('adm-bids').textContent = `₹${s.totalBidCollection.toLocaleString('en-IN')}`;
  document.getElementById('adm-pnl').textContent = `₹${s.netProfitLoss.toLocaleString('en-IN')}`;
  document.getElementById('adm-users-count').textContent = `${s.activeUsers}/${s.totalUsers}`;

  const opts = ov.markets.map((m) => `<option value="${m.slug}">${m.name}</option>`).join('');
  ['adm-market-select', 'risk-market-select'].forEach((id) => {
    const sel = document.getElementById(id);
    const prev = sel.value;
    sel.innerHTML = opts;
    if (prev && ov.markets.some((m) => m.slug === prev)) sel.value = prev;
  });

  // Players & Wallets
  document.getElementById('admin-users-list').innerHTML = ov.users
    .map(
      (u) => `
      <div class="list-item">
        <div>
          <strong>${u.username} (${u.mobile})</strong>
          <div class="muted">${u.id} · Main ₹${u.wallet.mainBalance} · Dep ₹${u.wallet.depositBalance} · Bids: ${u.bidCount}</div>
        </div>
        <div class="form-row">
          <button class="btn-soft-pill" data-adj-user="${u.id}" data-amt="500" type="button">+₹500</button>
          <button class="btn-danger" data-toggle-user="${u.id}" type="button">${u.status === 'ACTIVE' ? 'Block' : 'Unblock'}</button>
        </div>
      </div>`
    )
    .join('');

  // All Bids
  document.getElementById('admin-bets-list').innerHTML = ov.bets.length
    ? ov.bets
        .slice(0, 40)
        .map(
          (b) => `
        <div class="list-item">
          <div>
            <strong>${b.username} · ${b.marketName} (${b.betType}: ${b.pick})</strong>
            <div class="muted">${b.id} · ${b.session} · Stake ₹${b.stake}</div>
          </div>
          <span class="badge badge-${b.status}">${b.status}${b.status === 'WON' ? ` +₹${b.wonAmount}` : ''}</span>
        </div>`
        )
        .join('')
    : '<p class="muted">No bids placed yet.</p>';

  // Finance Queues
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
          return `<div class="list-item"><div><strong>${it.username} · ${it.kind === 'DEP' ? 'Deposit' : 'Withdraw'} ₹${it.amount}</strong><div class="muted">${it.id} · ${it.utrNumber || it.destination || ''}</div></div><div class="form-row">${actions}</div></div>`;
        })
        .join('')
    : '<p class="muted">No finance requests.</p>';

  // Audit Log
  document.getElementById('audit-log-list').innerHTML = ov.auditLog
    .slice(0, 25)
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

document.addEventListener('click', async (e) => {
  try {
    if (e.target.dataset.adjUser) {
      await api(`/api/v1/admin/users/${e.target.dataset.adjUser}/adjust`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: Number(e.target.dataset.amt), note: 'Admin Bonus Credit' }),
      });
      showToast('Wallet adjusted (+₹500)');
      await refreshAdmin();
    } else if (e.target.dataset.toggleUser) {
      await api(`/api/v1/admin/users/${e.target.dataset.toggleUser}/toggle-status`, { method: 'POST' });
      showToast('Player status updated');
      await refreshAdmin();
    } else if (e.target.dataset.admDepApprove) {
      await api(`/api/v1/admin/deposits/${e.target.dataset.admDepApprove}/approve`, { method: 'POST' });
      showToast('Deposit approved & credited');
      await refreshAdmin();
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
      await refreshAdmin();
    }
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('theme-toggle').addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  document.getElementById('theme-toggle').textContent = isDark ? '☀️' : '🌙';
});

document.getElementById('admin-refresh-btn').addEventListener('click', refreshAdmin);
document.getElementById('risk-market-select').addEventListener('change', loadRiskReport);

document.getElementById('adm-panna-input').addEventListener('input', async (e) => {
  const panna = e.target.value.trim();
  const box = document.getElementById('adm-panna-preview');
  if (panna.length !== 3) {
    box.textContent = 'Enter a 3-digit panna to preview Ank';
    return;
  }
  try {
    const data = await api('/api/v1/admin/results/preview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ panna }),
    });
    box.textContent = `Valid Panna ${data.panna} → Ank ${data.ank}`;
  } catch (err) {
    box.textContent = err.message;
  }
});

document.getElementById('declare-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const marketSlug = document.getElementById('adm-market-select').value;
    const session = document.getElementById('adm-session-select').value;
    const panna = document.getElementById('adm-panna-input').value.trim();
    const res = await api('/api/v1/admin/results/declare', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ marketSlug, session, panna }),
    });
    showToast(`Declared ${res.market.name} ${session}: Settled ${res.settledCount} bids (Payout ₹${res.totalPayout})`);
    await refreshAdmin();
  } catch (err) {
    showToast(err.message, true);
  }
});

document.getElementById('adm-revert-btn').addEventListener('click', async () => {
  try {
    const marketSlug = document.getElementById('adm-market-select').value;
    const session = document.getElementById('adm-session-select').value;
    const res = await api('/api/v1/admin/results/revert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ marketSlug, session }),
    });
    showToast(`Reverted ${res.market.name} ${session}: ${res.revertedCount} bids reset, ₹${res.reversedAmount} reversed`);
    await refreshAdmin();
  } catch (err) {
    showToast(err.message, true);
  }
});

refreshAdmin();

/* =============================================
   FUNDWISE — Application Logic
   ============================================= */

// ---- STATE ----
const state = {
  currentStep: 1,
  profile: {
    name: '',
    age: '',
    amount: '',
    experience: '',
    goals: [],
    horizon: '',
    risk: '',
    amc: ''
  },
  explore: {
    search: '',
    type: '',
    category: '',
    amc: '',
    page: 1,
    perPage: 24,
    view: 'grid',
    filtered: []
  }
};

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  populateFilters();
  populateCategoryCloud();
  setupExplore();
  setupChipGroups();
  setupGoalCards();
});

// ---- NAVIGATION SCROLL EFFECT ----
window.addEventListener('scroll', () => {
  const nav = document.getElementById('nav');
  if (window.scrollY > 40) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
});

// ---- POPULATE FILTERS ----
function populateFilters() {
  const categories = [...new Set(FUNDS_DB.map(f => f.category))].sort();
  const amcs = [...new Set(FUNDS_DB.map(f => f.amc))].sort();

  const catSel = document.getElementById('filter-category');
  const amcSel = document.getElementById('filter-amc');
  const amcAdvisor = document.getElementById('inp-amc');

  categories.forEach(c => {
    if (!c) return;
    const o = document.createElement('option');
    o.value = c; o.textContent = c;
    catSel.appendChild(o);
  });

  amcs.forEach(a => {
    if (!a) return;
    const o1 = document.createElement('option');
    o1.value = a; o1.textContent = a;
    amcSel.appendChild(o1);

    const o2 = document.createElement('option');
    o2.value = a; o2.textContent = a;
    amcAdvisor.appendChild(o2);
  });
}

// ---- CATEGORY CLOUD ----
function populateCategoryCloud() {
  const container = document.getElementById('category-cloud');
  const keyCategories = [
    { label: 'Large Cap', color: '#3b82f6' },
    { label: 'Mid Cap', color: '#38a169' },
    { label: 'Small Cap', color: '#e53e3e' },
    { label: 'ELSS', color: '#d4a84b' },
    { label: 'Liquid Fund', color: '#0bc5ea' },
    { label: 'Flexi Cap', color: '#805ad5' },
    { label: 'Index Funds', color: '#3b82f6' },
    { label: 'Gilt Fund', color: '#38a169' },
    { label: 'Hybrid', color: '#e53e3e' },
    { label: 'Sectoral', color: '#f6ad55' },
    { label: 'Overnight', color: '#0bc5ea' },
    { label: 'Debt - Short', color: '#9f7aea' },
    { label: 'Multi Cap', color: '#d4a84b' },
    { label: 'FoF', color: '#667eea' },
    { label: 'Retirement', color: '#38a169' },
    { label: 'Gold ETF', color: '#f6e05e' },
    { label: 'Corporate Bond', color: '#0bc5ea' },
    { label: 'Balanced', color: '#3b82f6' },
  ];

  keyCategories.forEach(({ label, color }) => {
    const el = document.createElement('div');
    el.className = 'cat-tag';
    el.textContent = label;
    el.style.borderColor = color + '44';
    el.style.color = color;
    el.style.background = color + '11';
    container.appendChild(el);
  });
}

// ---- CHIP GROUPS ----
function setupChipGroups() {
  document.querySelectorAll('.chip-group').forEach(group => {
    group.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        group.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
      });
    });
  });
}

// ---- GOAL CARDS ----
function setupGoalCards() {
  document.querySelectorAll('.goal-card').forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('selected');
    });
  });
}

// ---- STEP NAVIGATION ----
function nextStep(from) {
  if (from === 1) {
    const name = document.getElementById('inp-name').value.trim();
    const age = document.querySelector('#chips-age .chip.selected')?.dataset.val;
    const amount = document.querySelector('#chips-amount .chip.selected')?.dataset.val;
    const exp = document.querySelector('#chips-exp .chip.selected')?.dataset.val;

    if (!age || !amount || !exp) {
      showToast('Please fill in all fields to continue.');
      return;
    }
    state.profile.name = name || 'Investor';
    state.profile.age = age;
    state.profile.amount = parseInt(amount);
    state.profile.experience = exp;
  }

  if (from === 2) {
    const goals = [...document.querySelectorAll('.goal-card.selected')].map(c => c.dataset.val);
    const horizon = document.querySelector('#chips-horizon .chip.selected')?.dataset.val;
    if (!horizon) {
      showToast('Please select your investment horizon.');
      return;
    }
    state.profile.goals = goals;
    state.profile.horizon = horizon;
  }

  goToStep(from + 1);
}

function prevStep(from) { goToStep(from - 1); }

function goToStep(step) {
  document.querySelectorAll('.form-panel').forEach(p => p.classList.remove('active'));
  document.querySelector(`#panel-${step}`).classList.add('active');

  document.querySelectorAll('.step').forEach((s, i) => {
    s.classList.remove('active', 'done');
    if (i + 1 < step) s.classList.add('done');
    if (i + 1 === step) s.classList.add('active');
  });

  // Update step lines
  for (let i = 1; i <= 3; i++) {
    const line = document.getElementById(`line-${i}-${i+1}`);
    if (line) {
      if (i < step - 1) line.classList.add('done');
      else line.classList.remove('done');
    }
  }

  state.currentStep = step;

  setTimeout(() => {
    document.getElementById('advisor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 50);
}

// ---- RISK SELECTION ----
function selectRisk(el) {
  document.querySelectorAll('.risk-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
  state.profile.risk = el.dataset.val;
}

// ---- RECOMMENDATIONS ENGINE ----
function getRecommendations() {
  const risk = document.querySelector('.risk-card.selected')?.dataset.val;
  if (!risk) {
    showToast('Please select your risk appetite.');
    return;
  }
  state.profile.risk = risk;
  state.profile.amc = document.getElementById('inp-amc').value;

  goToStep(4);

  // Show loading
  document.getElementById('results-loading').style.display = 'block';
  document.getElementById('results-list').innerHTML = '';
  document.getElementById('results-footer').style.display = 'none';

  setTimeout(() => {
    const results = scoreFunds();
    renderResults(results);
  }, 1200);
}

function scoreFunds() {
  const { goals, risk, horizon, amount, experience, age, amc } = state.profile;

  // Category preferences based on risk
  const categoryScores = {
    low: {
      'Debt Scheme - Liquid Fund': 10,
      'Debt Scheme - Overnight Fund': 10,
      'Debt Scheme - Ultra Short Duration Fund': 9,
      'Debt Scheme - Short Duration Fund': 8,
      'Debt Scheme - Gilt Fund': 8,
      'Debt Scheme - Corporate Bond Fund': 7,
      'Debt Scheme - Banking and PSU Fund': 7,
      'Debt Scheme - Money Market Fund': 8,
      'Debt Scheme - Low Duration Fund': 8,
      'Hybrid Scheme - Conservative Hybrid Fund': 6,
      'Other Scheme - Index Funds': 5,
    },
    medium: {
      'Equity Scheme - Large Cap Fund': 10,
      'Equity Scheme - Large & Mid Cap Fund': 9,
      'Equity Scheme - Flexi Cap Fund': 9,
      'Other Scheme - Index Funds': 9,
      'Hybrid Scheme - Aggressive Hybrid Fund': 8,
      'Hybrid Scheme - Balanced Hybrid Fund': 8,
      'Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage': 8,
      'Equity Scheme - Multi Cap Fund': 7,
      'Equity Scheme - ELSS': 7,
      'Hybrid Scheme - Multi Asset Allocation': 7,
    },
    high: {
      'Equity Scheme - Small Cap Fund': 10,
      'Equity Scheme - Mid Cap Fund': 10,
      'Equity Scheme - Sectoral/ Thematic': 9,
      'Equity Scheme - Multi Cap Fund': 8,
      'Equity Scheme - Large & Mid Cap Fund': 8,
      'Equity Scheme - Flexi Cap Fund': 7,
      'Equity Scheme - Contra Fund': 7,
      'Equity Scheme - Focused Fund': 7,
      'Other Scheme - FoF Domestic': 5,
    }
  };

  // Goal-category mapping
  const goalCategoryBoost = {
    tax: ['Equity Scheme - ELSS', 'ELSS'],
    emergency: ['Debt Scheme - Liquid Fund', 'Debt Scheme - Overnight Fund', 'Debt Scheme - Ultra Short Duration Fund'],
    income: ['Debt Scheme - Corporate Bond Fund', 'Debt Scheme - Banking and PSU Fund', 'Hybrid Scheme - Conservative Hybrid Fund'],
    retirement: ['Solution Oriented Scheme - Retirement Fund', 'Equity Scheme - Flexi Cap Fund', 'Other Scheme - Index Funds'],
    child: ['Solution Oriented Scheme - Children s Fund', 'Equity Scheme - Large Cap Fund', 'Hybrid Scheme - Aggressive Hybrid Fund'],
    wealth: ['Equity Scheme - Mid Cap Fund', 'Equity Scheme - Small Cap Fund', 'Equity Scheme - Flexi Cap Fund', 'Other Scheme - Index Funds'],
  };

  const scores = FUNDS_DB.map(fund => {
    let score = 0;
    const cat = fund.category;

    // Base category score
    const catMap = categoryScores[risk] || {};
    score += (catMap[cat] || 0) * 8;

    // Goal boosts
    goals.forEach(goal => {
      const boostCats = goalCategoryBoost[goal] || [];
      if (boostCats.some(c => cat.includes(c))) score += 20;
    });

    // Horizon adjustments
    if (horizon === 'short') {
      if (cat.includes('Liquid') || cat.includes('Overnight') || cat.includes('Ultra Short') || cat.includes('Money Market')) score += 25;
      if (cat.includes('Equity') && !cat.includes('ELSS')) score -= 15;
    }
    if (horizon === 'medium') {
      if (cat.includes('Short Duration') || cat.includes('Low Duration') || cat.includes('Hybrid')) score += 15;
    }
    if (horizon === 'long' || horizon === 'verylong') {
      if (cat.includes('Equity') || cat.includes('Index') || cat.includes('ELSS')) score += 20;
      if (cat.includes('Liquid') || cat.includes('Overnight')) score -= 10;
    }

    // AMC preference
    if (amc && fund.amc === amc) score += 15;

    // Prefer open ended for liquidity
    if (fund.type === 'Open Ended') score += 5;

    // Prefer established AMCs
    const topAMCs = ['HDFC Asset Management', 'SBI Funds Management', 'ICICI Prudential', 'Axis Asset Management', 'Kotak Mahindra', 'Nippon Life', 'Mirae Asset', 'UTI Asset', 'Aditya Birla', 'Franklin Templeton', 'DSP Asset', 'PPFAS'];
    if (topAMCs.some(t => fund.amc.includes(t))) score += 8;

    // Experience bonus for complex categories
    if (experience === 'beginner' && (cat.includes('Sectoral') || cat.includes('Small Cap'))) score -= 10;
    if (experience === 'experienced' && (cat.includes('Sectoral') || cat.includes('Contra'))) score += 5;

    // Add randomness for variety
    score += Math.random() * 5;

    return { ...fund, score };
  });

  scores.sort((a, b) => b.score - a.score);
  return scores.slice(0, 12);
}

function renderResults(funds) {
  document.getElementById('results-loading').style.display = 'none';

  const name = state.profile.name;
  document.getElementById('results-title').textContent = `${name ? name + "'s " : ''}Top Fund Picks`;
  document.getElementById('results-sub').textContent = `Based on your profile — ${state.profile.risk} risk, ${state.profile.horizon} horizon`;

  const list = document.getElementById('results-list');
  list.innerHTML = '';

  const maxScore = funds[0]?.score || 1;

  funds.forEach((fund, i) => {
    const matchPct = Math.round((fund.score / maxScore) * 100);
    const card = document.createElement('div');
    card.className = 'result-card';
    card.style.animationDelay = `${i * 0.06}s`;
    card.onclick = () => openModal(fund);

    const badgeClass = getBadgeClass(fund.category);
    const badgeLabel = getCategoryLabel(fund.category);

    card.innerHTML = `
      <div class="result-rank ${i === 0 ? 'gold-r' : ''}">${i + 1}</div>
      <div class="result-info">
        <div class="result-name">${fund.name}</div>
        <div class="result-meta">${fund.amc} · ${fund.type} · Min: ${formatAmount(fund.minAmount)}</div>
      </div>
      <div class="result-badges">
        <span class="badge ${badgeClass}">${badgeLabel}</span>
        <span class="match-pill">${matchPct}% match</span>
      </div>
    `;
    list.appendChild(card);
  });

  document.getElementById('results-footer').style.display = 'block';
}

// ---- EXPLORE SECTION ----
function setupExplore() {
  state.explore.filtered = FUNDS_DB;
  renderFunds();

  const searchInput = document.getElementById('search-input');
  const clearBtn = document.getElementById('search-clear');

  searchInput.addEventListener('input', () => {
    state.explore.search = searchInput.value;
    clearBtn.style.display = searchInput.value ? 'flex' : 'none';
    state.explore.page = 1;
    applyFilters();
  });

  ['filter-type', 'filter-category', 'filter-amc'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      state.explore.type = document.getElementById('filter-type').value;
      state.explore.category = document.getElementById('filter-category').value;
      state.explore.amc = document.getElementById('filter-amc').value;
      state.explore.page = 1;
      applyFilters();
    });
  });
}

function applyFilters() {
  const { search, type, category, amc } = state.explore;
  const s = search.toLowerCase();

  state.explore.filtered = FUNDS_DB.filter(f => {
    if (type && f.type !== type) return false;
    if (category && f.category !== category) return false;
    if (amc && f.amc !== amc) return false;
    if (s) {
      return f.name.toLowerCase().includes(s) ||
             f.amc.toLowerCase().includes(s) ||
             f.category.toLowerCase().includes(s) ||
             f.isin.toLowerCase().includes(s) ||
             f.code.includes(s);
    }
    return true;
  });

  renderFunds();
}

function renderFunds() {
  const { filtered, page, perPage, view } = state.explore;
  const total = filtered.length;
  const start = (page - 1) * perPage;
  const end = start + perPage;
  const pageFunds = filtered.slice(start, end);

  document.getElementById('table-count').textContent = `Showing ${pageFunds.length} of ${total.toLocaleString()} funds`;

  const container = document.getElementById('funds-container');
  container.className = view === 'grid' ? 'funds-grid' : 'funds-list';
  container.innerHTML = '';

  if (pageFunds.length === 0) {
    container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px;color:#7d8fa8">No funds match your filters. Try adjusting your search.</div>';
  }

  pageFunds.forEach(fund => {
    const card = document.createElement('div');
    card.className = 'fund-card';
    card.onclick = () => openModal(fund);

    const badgeClass = getBadgeClass(fund.category);
    const badgeLabel = getCategoryLabel(fund.category);

    if (view === 'list') {
      card.innerHTML = `
        <div class="fc-header">
          <div>
            <div class="fc-amc">${fund.amc}</div>
            <div class="fc-name">${fund.name}</div>
          </div>
        </div>
        <div class="fc-footer">
          <span class="badge ${badgeClass}">${badgeLabel}</span>
          <span class="badge" style="background:rgba(125,143,168,0.1);border-color:rgba(125,143,168,0.2);color:#7d8fa8">${fund.type}</span>
          <span class="fc-min">${formatAmount(fund.minAmount)}</span>
        </div>
      `;
    } else {
      card.innerHTML = `
        <div class="fc-header">
          <div class="fc-amc">${truncate(fund.amc, 30)}</div>
          <span class="badge ${badgeClass}" style="flex-shrink:0">${badgeLabel}</span>
        </div>
        <div class="fc-name">${fund.name}</div>
        <div class="fc-footer">
          <span class="badge" style="background:rgba(125,143,168,0.1);border-color:rgba(125,143,168,0.2);color:#7d8fa8;font-size:10px">${fund.type}</span>
          <span class="fc-min">${formatAmount(fund.minAmount)}</span>
        </div>
      `;
    }

    container.appendChild(card);
  });

  renderPagination(total);
}

function renderPagination(total) {
  const { page, perPage } = state.explore;
  const totalPages = Math.ceil(total / perPage);
  const container = document.getElementById('pagination');
  container.innerHTML = '';

  if (totalPages <= 1) return;

  const addBtn = (label, targetPage, disabled = false, active = false) => {
    const btn = document.createElement('button');
    btn.className = 'page-btn' + (active ? ' active' : '');
    btn.textContent = label;
    btn.disabled = disabled;
    btn.onclick = () => {
      state.explore.page = targetPage;
      renderFunds();
      document.getElementById('explore').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    container.appendChild(btn);
  };

  addBtn('←', page - 1, page === 1);

  const range = getPaginationRange(page, totalPages);
  range.forEach(p => {
    if (p === '...') {
      const dots = document.createElement('span');
      dots.textContent = '…';
      dots.style.cssText = 'padding: 0 4px; color: #4a5568; display:flex;align-items:center;';
      container.appendChild(dots);
    } else {
      addBtn(p, p, false, p === page);
    }
  });

  addBtn('→', page + 1, page === totalPages);
}

function getPaginationRange(current, total) {
  if (total <= 7) return Array.from({length: total}, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, '...', total];
  if (current >= total - 3) return [1, '...', total-4, total-3, total-2, total-1, total];
  return [1, '...', current-1, current, current+1, '...', total];
}

function setView(view) {
  state.explore.view = view;
  document.getElementById('btn-grid').classList.toggle('active', view === 'grid');
  document.getElementById('btn-list').classList.toggle('active', view === 'list');
  renderFunds();
}

function clearFilters() {
  document.getElementById('filter-type').value = '';
  document.getElementById('filter-category').value = '';
  document.getElementById('filter-amc').value = '';
  state.explore.type = '';
  state.explore.category = '';
  state.explore.amc = '';
  state.explore.page = 1;
  applyFilters();
}

function clearSearch() {
  document.getElementById('search-input').value = '';
  document.getElementById('search-clear').style.display = 'none';
  state.explore.search = '';
  state.explore.page = 1;
  applyFilters();
}

// ---- MODAL ----
function openModal(fund) {
  const modal = document.getElementById('fund-modal');
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');

  const badgeClass = getBadgeClass(fund.category);
  const badgeLabel = getCategoryLabel(fund.category);

  content.innerHTML = `
    <div class="modal-fund-name">${fund.name}</div>
    <div class="modal-amc">${fund.amc}</div>
    <div class="modal-grid">
      <div class="modal-item">
        <label>Scheme Type</label>
        <strong>${fund.type}</strong>
      </div>
      <div class="modal-item">
        <label>Category</label>
        <strong><span class="badge ${badgeClass}" style="display:inline-block">${badgeLabel}</span></strong>
      </div>
      <div class="modal-item">
        <label>Minimum Investment</label>
        <strong>${formatAmount(fund.minAmount)}</strong>
      </div>
      <div class="modal-item">
        <label>Scheme Code</label>
        <strong style="font-family:'DM Mono',monospace">${fund.code}</strong>
      </div>
      <div class="modal-item">
        <label>Launch Date</label>
        <strong>${fund.launch || '—'}</strong>
      </div>
      <div class="modal-item">
        <label>Full Category</label>
        <strong style="font-size:12px">${fund.category}</strong>
      </div>
    </div>
    ${fund.navName ? `<div style="margin-bottom:12px"><span class="modal-isin-label">NAV Plan Name</span><div class="modal-nav-name">${fund.navName}</div></div>` : ''}
    ${fund.isin ? `<span class="modal-isin-label">ISIN</span><div class="modal-isin">${fund.isin}</div>` : ''}
    <p style="font-size:12px;color:#4a5568;line-height:1.7">⚠️ This information is for educational purposes only. Please verify scheme details on the AMFI website or with your financial advisor before investing. Mutual fund investments are subject to market risks.</p>
  `;

  overlay.classList.add('open');
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('fund-modal').classList.remove('open');
  document.getElementById('modal-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ---- ADVISOR RESET ----
function resetAdvisor() {
  // Reset state
  state.profile = { name: '', age: '', amount: '', experience: '', goals: [], horizon: '', risk: '', amc: '' };

  // Reset UI
  document.getElementById('inp-name').value = '';
  document.querySelectorAll('.chip').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.goal-card').forEach(c => c.classList.remove('selected'));
  document.querySelectorAll('.risk-card').forEach(c => c.classList.remove('selected'));
  document.getElementById('inp-amc').value = '';

  goToStep(1);
}

// ---- UTILITIES ----
function getBadgeClass(category) {
  if (!category) return 'badge-other';
  const c = category.toLowerCase();
  if (c.includes('equity') || c.includes('elss')) return 'badge-equity';
  if (c.includes('debt') || c.includes('liquid') || c.includes('gilt') || c.includes('money market')) return 'badge-debt';
  if (c.includes('hybrid')) return 'badge-hybrid';
  return 'badge-other';
}

function getCategoryLabel(category) {
  if (!category) return 'Other';
  const map = {
    'Equity Scheme - Large Cap Fund': 'Large Cap',
    'Equity Scheme - Large & Mid Cap Fund': 'Large & Mid Cap',
    'Equity Scheme - Mid Cap Fund': 'Mid Cap',
    'Equity Scheme - Small Cap Fund': 'Small Cap',
    'Equity Scheme - Flexi Cap Fund': 'Flexi Cap',
    'Equity Scheme - Multi Cap Fund': 'Multi Cap',
    'Equity Scheme - ELSS': 'ELSS',
    'Equity Scheme - Sectoral/ Thematic': 'Sectoral',
    'Equity Scheme - Focused Fund': 'Focused',
    'Equity Scheme - Contra Fund': 'Contra',
    'Equity Scheme - Value Fund': 'Value',
    'Equity Scheme - Dividend Yield Fund': 'Dividend Yield',
    'Debt Scheme - Liquid Fund': 'Liquid',
    'Debt Scheme - Overnight Fund': 'Overnight',
    'Debt Scheme - Ultra Short Duration Fund': 'Ultra Short',
    'Debt Scheme - Short Duration Fund': 'Short Duration',
    'Debt Scheme - Medium Duration Fund': 'Med Duration',
    'Debt Scheme - Medium to Long Duration Fund': 'Med-Long Duration',
    'Debt Scheme - Long Duration Fund': 'Long Duration',
    'Debt Scheme - Gilt Fund': 'Gilt',
    'Debt Scheme - Corporate Bond Fund': 'Corp Bond',
    'Debt Scheme - Banking and PSU Fund': 'Banking & PSU',
    'Debt Scheme - Credit Risk Fund': 'Credit Risk',
    'Debt Scheme - Money Market Fund': 'Money Market',
    'Debt Scheme - Dynamic Bond': 'Dynamic Bond',
    'Hybrid Scheme - Aggressive Hybrid Fund': 'Aggressive Hybrid',
    'Hybrid Scheme - Conservative Hybrid Fund': 'Consv. Hybrid',
    'Hybrid Scheme - Balanced Hybrid Fund': 'Balanced Hybrid',
    'Hybrid Scheme - Dynamic Asset Allocation or Balanced Advantage': 'BAF',
    'Hybrid Scheme - Arbitrage Fund': 'Arbitrage',
    'Hybrid Scheme - Multi Asset Allocation': 'Multi Asset',
    'Hybrid Scheme - Equity Savings': 'Equity Savings',
    'Other Scheme - Index Funds': 'Index Fund',
    'Other Scheme - Gold ETF': 'Gold ETF',
    'Other Scheme - Other  ETFs': 'ETF',
    'Other Scheme - FoF Domestic': 'FoF',
    'Other Scheme - FoF Overseas': 'FoF Overseas',
    'Solution Oriented Scheme - Retirement Fund': 'Retirement',
    'Solution Oriented Scheme - Children s Fund': 'Children\'s',
    'ELSS': 'ELSS',
  };
  return map[category] || category.replace(/^(Equity|Debt|Hybrid|Other|Solution Oriented) Scheme - /, '').substring(0, 18);
}

function formatAmount(amount) {
  if (!amount) return '—';
  const num = parseInt(amount.toString().replace(/[^0-9]/g, ''));
  if (isNaN(num)) return amount.replace('Rs.', '₹').substring(0, 20);
  if (num >= 100000) return `₹${(num/100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num/1000).toFixed(0)}K`;
  return `₹${num}`;
}

function truncate(str, len) {
  return str && str.length > len ? str.substring(0, len) + '…' : str;
}

function showToast(msg) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
    background: #0d1f3c; color: white;
    padding: 12px 24px; border-radius: 100px;
    font-size: 14px; font-weight: 500; z-index: 500;
    font-family: 'Outfit', sans-serif;
    box-shadow: 0 16px 48px rgba(13,31,60,0.25);
    animation: toastIn 0.3s ease;
  `;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

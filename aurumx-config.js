// ============================================
// AURUMX — Supabase Config
// Shared across all pages
// ============================================

const SUPABASE_URL = 'https://nundhekeeteivwayjclk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_oMz7CuS5P1fcWzqUrtoawQ_FT5aOm0u';

const { createClient } = supabase;
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function fmt(n) {
  return '$' + parseFloat(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function showToast(msg, type = '') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = 'toast show ' + type;
  setTimeout(() => t.classList.remove('show'), 3200);
}

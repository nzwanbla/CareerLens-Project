import { v4 as uuidv4 } from 'uuid';

const USER_ID_KEY = 'careerlens_user_id';
const PROGRESS_KEY = 'careerlens_roadmap_progress';
const GUEST_RESULTS_KEY = 'careerlens_guest_session_results';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function getOrCreateUserId() {
  let userId = localStorage.getItem(USER_ID_KEY);
  if (!userId) {
    userId = uuidv4();
    localStorage.setItem(USER_ID_KEY, userId);
  }
  return userId;
}

export function resetAnalysisSession() {
  localStorage.removeItem(USER_ID_KEY);
  localStorage.removeItem(PROGRESS_KEY);
  sessionStorage.clear();
}

export function sanitizeTextInput(value, maxLength = 100) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  const trimmed = email.trim();
  return trimmed.length > 0 && trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
}

export function getRoadmapProgressMap() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function toggleRoadmapItemProgress(roleKey, itemKey) {
  const map = getRoadmapProgressMap();
  const roleItems = new Set(map[roleKey] || []);
  if (roleItems.has(itemKey)) {
    roleItems.delete(itemKey);
  } else {
    roleItems.add(itemKey);
  }
  map[roleKey] = Array.from(roleItems);
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
  return map[roleKey];
}

export function saveGuestSessionResult(method, resultData) {
  try {
    const raw = sessionStorage.getItem(GUEST_RESULTS_KEY);
    const current = raw ? JSON.parse(raw) : {};
    const unwrapped = resultData?.data?.data || resultData?.data || resultData;
    current[method] = {
      method,
      created_at: new Date().toISOString(),
      result_payload: unwrapped
    };
    sessionStorage.setItem(GUEST_RESULTS_KEY, JSON.stringify(current));
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

export function getGuestSummary() {
  let stored = {};
  try {
    const raw = sessionStorage.getItem(GUEST_RESULTS_KEY);
    stored = raw ? JSON.parse(raw) : {};
  } catch {
    stored = {};
  }

  const completedMethods = Object.keys(stored).filter((m) => stored[m]?.result_payload);
  const roleMap = new Map();

  for (const method of completedMethods) {
    const recs = stored[method]?.result_payload?.recommendations || [];
    for (const rec of recs) {
      const key = rec.role_id || rec.role_name;
      if (!key) continue;
      if (!roleMap.has(key)) {
        roleMap.set(key, {
          role_id: rec.role_id || key,
          role_name: rec.role_name || key,
          description: rec.description || '',
          salary_range: rec.salary_range || '-',
          methods: [],
          scores: []
        });
      }
      const entry = roleMap.get(key);
      if (!entry.methods.includes(method)) entry.methods.push(method);
      if (typeof rec.match_pct === 'number') entry.scores.push(rec.match_pct);
    }
  }

  const combinedRecommendations = Array.from(roleMap.values())
    .map((entry) => ({
      role_id: entry.role_id,
      role_name: entry.role_name,
      description: entry.description,
      salary_range: entry.salary_range,
      matched_methods: entry.methods,
      method_count: entry.methods.length,
      avg_match_pct:
        entry.scores.length > 0
          ? Number((entry.scores.reduce((a, b) => a + b, 0) / entry.scores.length).toFixed(1))
          : null
    }))
    .sort((a, b) => {
      if (b.method_count !== a.method_count) return b.method_count - a.method_count;
      return (b.avg_match_pct ?? 0) - (a.avg_match_pct ?? 0);
    })
    .slice(0, 6);

  return {
    completed_methods: completedMethods,
    total_tests: completedMethods.length,
    latest_by_method: Object.fromEntries(
      completedMethods.map((m) => [
        m,
        {
          test_name: m,
          created_at: stored[m].created_at,
          top_roles: (stored[m].result_payload?.recommendations || []).slice(0, 3).map((r) => ({
            role_id: r.role_id,
            role_name: r.role_name,
            match_pct: r.match_pct ?? null
          }))
        }
      ])
    ),
    combined_recommendations: combinedRecommendations
  };
}

export async function downloadPdfReport({ type, reqData, resData }) {
  const userId = localStorage.getItem(USER_ID_KEY);
  const response = await fetch(`${import.meta.env.VITE_API_URL}/pdf/download`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, reqData, resData, userId })
  });

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}));
    throw new Error(errJson.message || 'Gagal mengunduh laporan PDF.');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CareerLens_Laporan_${type}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

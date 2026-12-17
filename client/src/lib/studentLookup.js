import { supabase } from './supabase';

// VITE_API_URL को अपने lib/api.js वाले base URL के env नाम से मिला लें
const API_ROOT = String(import.meta.env.VITE_API_URL || '')
  .replace(/\/+$/, '')
  .replace(/\/api\/v1$/, '');

const AUTO_FIELDS = ['name', 'registration_no', 'roll_no', 'email', 'branch', 'semester', 'avatar_url'];

export async function lookupStudent({ registrationNumber, rollNumber }) {
  const params = new URLSearchParams();
  if (registrationNumber) params.set('registration_number', registrationNumber);
  if (rollNumber) params.set('roll_number', rollNumber);

  const { data } = await supabase.auth.getSession();
  const response = await fetch(`${API_ROOT}/api/v1/students/lookup?${params}`, {
    headers: { Authorization: `Bearer ${data.session?.access_token || ''}` },
  });
  if (!response.ok) throw new Error(`Student lookup failed (${response.status})`);

  const body = await response.json();
  return body.student || null;
}

// User ने खुद जो लिखा है वही लौटाता है; auto-fill हुई value को search में नहीं गिनते
export function typedValue(member, field) {
  const value = String(member[field] || '').trim();
  return value && value !== member.autofill?.[field] ? value : '';
}

// पिछला auto-fill हटाकर नए student की details खाली fields में भरता है
export function applyStudent(member, student) {
  const next = { ...member };
  const previous = member.autofill || {};
  for (const field of AUTO_FIELDS) {
    if (previous[field] && next[field] === previous[field]) next[field] = '';
  }

  const found = student
    ? {
        name: student.full_name,
        registration_no: student.registration_number,
        roll_no: student.roll_number,
        email: student.email,
        branch: student.branch,
        semester: student.semester,
        avatar_url: student.avatar_url,
      }
    : {};

  const autofill = {};
  for (const field of AUTO_FIELDS) {
    const value = String(found[field] || '').trim();
    if (value && !String(next[field] || '').trim()) {
      next[field] = value;
      autofill[field] = value;
    }
  }
  next.autofill = autofill;

  const changed = AUTO_FIELDS.some((field) => next[field] !== member[field]);
  return changed ? next : member;
}
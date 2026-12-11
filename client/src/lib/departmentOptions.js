import { useQuery } from '@tanstack/react-query';
import { supabase } from './supabase';

async function fetchDepartments() {
  const { data, error } = await supabase.rpc('researchflow_active_department_options');

  if (error) throw error;
  return data || [];
}

function buildDepartmentOptions(departments, existingCodes) {
  const options = new Map();

  for (const { code, name } of departments) {
    if (code && !options.has(code)) {
      options.set(code, { value: code, label: name ? `${name} (${code})` : code });
    }
  }

  for (const code of existingCodes) {
    if (code && !options.has(code)) {
      options.set(code, { value: code, label: `${code} (existing)` });
    }
  }

  return Array.from(options.values());
}

export function useDepartmentOptions({ enabled = true } = {}) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['active-department-options'],
    queryFn: fetchDepartments,
    enabled,
    staleTime: 60_000,
  });

  let departmentPlaceholder = 'Select department';
  if (isLoading) {
    departmentPlaceholder = 'Loading departments…';
  } else if (!data?.length) {
    departmentPlaceholder = isError ? 'Could not load departments' : 'No active departments';
  }

  return {
    departmentPlaceholder,
    getDepartmentOptions: (existingCodes = []) =>
      buildDepartmentOptions(data || [], existingCodes),
  };
}

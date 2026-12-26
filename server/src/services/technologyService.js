import { supabaseAdmin } from '../config/supabase.js';
import { AppError } from '../middleware/errorHandler.js';

/* =============================================
   TECHNOLOGY HELPERS
============================================= */

function normalizeName(value) {
  return String(value ?? '')
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
}

function escapeLike(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

/* =============================================
   PROJECT LEADER AUTHORIZATION
============================================= */

async function ensureProjectLeader(projectId, userId) {
  const { data, error } = await supabaseAdmin
    .from('project_members')
    .select('team_role')
    .eq('project_id', projectId)
    .eq('student_id', userId)
    .eq('membership_status', 'active')
    .maybeSingle();

  if (error) {
    throw AppError(
      500,
      'QUERY_FAILED',
      'Failed to verify project permissions'
    );
  }

  if (!data || data.team_role !== 'leader') {
    throw AppError(
      403,
      'FORBIDDEN',
      'Only the leader can manage technologies'
    );
  }
}

/* =============================================
   LIST TECHNOLOGIES
============================================= */

export async function listTechnologies({
  category,
  search,
} = {}) {
  let query = supabaseAdmin
    .from('technologies')
    .select(
      'id, name, category, description, is_custom'
    )
    .eq('is_active', true)
    .order('category')
    .order('name');

  const normalizedCategory = normalizeName(category);
  const normalizedSearch = normalizeName(search);

  if (normalizedCategory) {
    query = query.eq(
      'category',
      normalizedCategory
    );
  }

  if (normalizedSearch) {
    query = query.ilike(
      'name',
      `%${escapeLike(normalizedSearch)}%`
    );
  }

  const { data, error } = await query;

  if (error) {
    throw AppError(
      500,
      'QUERY_FAILED',
      'Failed to load technologies'
    );
  }

  return data || [];
}

/* =============================================
   FIND EXISTING TECHNOLOGY
============================================= */

async function findTechnologyByName(name) {
  const { data, error } = await supabaseAdmin
    .from('technologies')
    .select('id, is_active')
    .ilike('name', escapeLike(name))
    .order('id')
    .limit(1)
    .maybeSingle();

  if (error) {
    throw AppError(
      500,
      'QUERY_FAILED',
      'Failed to check technology'
    );
  }

  return data;
}

/* =============================================
   FIND OR CREATE CUSTOM TECHNOLOGY
============================================= */

async function findOrCreateTechnology({
  name,
  category,
  userId,
}) {
  const technologyName = normalizeName(name);
  const technologyCategory =
    normalizeName(category) || 'Other';

  if (
    !technologyName ||
    technologyName.length > 80
  ) {
    throw AppError(
      400,
      'INVALID_TECHNOLOGY_NAME',
      'Technology name must contain 1 to 80 characters'
    );
  }

  if (technologyCategory.length > 80) {
    throw AppError(
      400,
      'INVALID_CATEGORY',
      'Invalid technology category'
    );
  }

  // Reuse an existing technology.
  const existing = await findTechnologyByName(
    technologyName
  );

  if (existing) {
    if (!existing.is_active) {
      throw AppError(
        409,
        'TECHNOLOGY_INACTIVE',
        'This technology is currently unavailable'
      );
    }

    return existing.id;
  }

  // Create only when genuinely missing.
  const { data, error } = await supabaseAdmin
    .from('technologies')
    .insert({
      name: technologyName,
      category: technologyCategory,
      is_custom: true,
      is_active: true,
      created_by: userId,
    })
    .select('id')
    .single();

  if (!error && data?.id) {
    return data.id;
  }

  // Handle concurrent duplicate insert attempts.
  if (error?.code === '23505') {
    const duplicate = await findTechnologyByName(
      technologyName
    );

    if (duplicate?.id && duplicate.is_active) {
      return duplicate.id;
    }
  }

  console.error(
    '[findOrCreateTechnology]',
    error
  );

  throw AppError(
    500,
    'CREATE_FAILED',
    'Failed to create custom technology'
  );
}

/* =============================================
   ADD PROJECT TECHNOLOGY
============================================= */

export async function addProjectTechnology(
  projectId,
  userId,
  payload = {}
) {
  await ensureProjectLeader(
    projectId,
    userId
  );

  let technologyId = payload.technology_id;

  // Supports old and new frontend payloads.
  const customName = normalizeName(
    payload.technology_name || payload.custom_name
  );

  if (!technologyId && customName) {
    technologyId = await findOrCreateTechnology({
      name: customName,
      category: payload.category,
      userId,
    });
  }

  if (!technologyId) {
    throw AppError(
      400,
      'TECHNOLOGY_REQUIRED',
      'Select or enter a technology'
    );
  }

  if (payload.technology_id) {
    const { data: technology, error: lookupError } =
      await supabaseAdmin
        .from('technologies')
        .select('id')
        .eq('id', technologyId)
        .eq('is_active', true)
        .maybeSingle();

    if (lookupError) {
      throw AppError(
        500,
        'QUERY_FAILED',
        'Failed to verify technology'
      );
    }

    if (!technology) {
      throw AppError(
        404,
        'TECHNOLOGY_NOT_FOUND',
        'Technology is unavailable'
      );
    }
  }

  const { data, error } = await supabaseAdmin
    .from('project_technologies')
    .upsert(
      {
        project_id: projectId,
        technology_id: technologyId,
        usage_status:
          payload.usage_status || 'planned',
        purpose: payload.purpose || null,
      },
      {
        onConflict: 'project_id,technology_id',
      }
    )
    .select(`
      id,
      usage_status,
      purpose,
      technology:technologies(
        id,
        name,
        category
      )
    `)
    .single();

  if (error) {
    console.error(
      '[addProjectTechnology]',
      error
    );

    throw AppError(
      500,
      'ADD_FAILED',
      'Failed to add technology'
    );
  }

  return data;
}

/* =============================================
   REMOVE PROJECT TECHNOLOGY
============================================= */

export async function removeProjectTechnology(
  projectId,
  technologyId,
  userId
) {
  await ensureProjectLeader(
    projectId,
    userId
  );

  const { error } = await supabaseAdmin
    .from('project_technologies')
    .delete()
    .eq('project_id', projectId)
    .eq('technology_id', technologyId);

  if (error) {
    throw AppError(
      500,
      'DELETE_FAILED',
      'Failed to remove technology'
    );
  }

  return {
    success: true,
  };
}

/* =============================================
   UPDATE PROJECT TECHNOLOGY
============================================= */

export async function updateProjectTechnology(
  projectId,
  technologyId,
  userId,
  payload = {}
) {
  await ensureProjectLeader(
    projectId,
    userId
  );

  const updates = {
    updated_at: new Date().toISOString(),
  };

  if (payload.usage_status !== undefined) {
    updates.usage_status = payload.usage_status;
  }

  if (payload.purpose !== undefined) {
    updates.purpose = payload.purpose;
  }

  const { data, error } = await supabaseAdmin
    .from('project_technologies')
    .update(updates)
    .eq('project_id', projectId)
    .eq('technology_id', technologyId)
    .select(`
      id,
      usage_status,
      purpose,
      technology:technologies(
        id,
        name,
        category
      )
    `)
    .single();

  if (error) {
    throw AppError(
      500,
      'UPDATE_FAILED',
      'Failed to update technology'
    );
  }

  return data;
}
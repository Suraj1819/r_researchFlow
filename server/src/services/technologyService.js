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

async function ensureProjectLeader(projectId, userId, { allowAdd = false } = {}) {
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

  if (data?.team_role === 'leader') return data;
  if (!data || !allowAdd) {
    throw AppError(403, 'FORBIDDEN', 'Only the leader can manage technologies');
  }
  // Project-scoped grant stored in the existing leader-controlled settings.
  // Fail closed on a missing grant, a read-only project or failed lookup.
  const { data: project, error: projectError } = await supabaseAdmin
    .from('projects').select('visibility, created_by').eq('id', projectId).maybeSingle();
  if (projectError) throw AppError(500, 'QUERY_FAILED', 'Failed to verify project visibility');
  if (!project || (project.visibility === 'private' && project.created_by !== userId)) {
    throw AppError(403, 'FORBIDDEN', 'Project is unavailable');
  }
  const { data: settings, error: settingsError } = await supabaseAdmin
    .from('rf_project_settings').select('read_only,member_permissions').eq('project_id', projectId).maybeSingle();
  if (settingsError) throw AppError(500, 'QUERY_FAILED', 'Failed to verify technology permissions');
  if (settings?.read_only || settings?.member_permissions?.[userId]?.technologies !== true) {
    throw AppError(403, 'FORBIDDEN', 'Your project leader has not enabled Add technologies');
  }
  return data;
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

async function logTechnologyActivity(projectId,userId,action,metadata) {
  try {
    const {error}=await supabaseAdmin.from('audit_logs').insert({
      actor_id:userId,action,entity_type:'project',entity_id:projectId,metadata
    });
    if(error)console.warn('[technology activity]',error.message);
  } catch(error){console.warn('[technology activity]',error.message);}
}
function technologyChanges(before,after) {
  return Object.fromEntries(['usage_status','purpose'].filter(key=>(before?.[key]??null)!==(after?.[key]??null)).map(key=>[key,{from:before?.[key]??null,to:after?.[key]??null}]));
}
async function getTechnologyBefore(projectId,technologyId) {
  const {data,error}=await supabaseAdmin.from('project_technologies')
    .select('id,usage_status,purpose,technology:technologies(id,name)')
    .eq('project_id',projectId).eq('technology_id',technologyId).maybeSingle();
  if(error)throw AppError(500,'QUERY_FAILED','Failed to read existing technology');
  return data;
}

export async function addProjectTechnology(
  projectId,
  userId,
  payload = {}
) {
  const membership = await ensureProjectLeader(projectId, userId, { allowAdd: true });
  const isLeader = membership.team_role === 'leader';

  let technologyId = payload.technology_id;
  // Delegation permits adding catalog items, not creating global custom technologies.
  if (!isLeader && !technologyId) {
    throw AppError(400, 'TECHNOLOGY_REQUIRED', 'Select an existing technology from the catalog');
  }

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

  const row = {
    project_id: projectId,
    technology_id: technologyId,
    usage_status: payload.usage_status || 'planned',
    purpose: payload.purpose || null,
  };
  // An add-only grant must not let a member edit an existing stack entry via upsert.
  const before=isLeader?await getTechnologyBefore(projectId,technologyId):null;
  const table = supabaseAdmin.from('project_technologies');
  const write = isLeader ? table.upsert(row, { onConflict: 'project_id,technology_id' }) : table.insert(row);
  const { data, error } = await write.select(`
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
    if (error.code === '23505') throw AppError(409, 'TECHNOLOGY_EXISTS', 'This technology is already in the project stack');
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

  const changes=before?technologyChanges(before,data):{};
  if(!before||Object.keys(changes).length)await logTechnologyActivity(projectId,userId,before?'technology.updated':'technology.added',{
    technology_id:technologyId,title:data.technology?.name||before?.technology?.name||'Technology',
    usage_status:data.usage_status,changes,
  });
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

  const before=await getTechnologyBefore(projectId,technologyId);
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

  if(before)await logTechnologyActivity(projectId,userId,'technology.removed',{technology_id:technologyId,title:before.technology?.name||'Technology',usage_status:before.usage_status});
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

  const before=await getTechnologyBefore(projectId,technologyId);
  if(!before)throw AppError(404,'NOT_FOUND','Technology not found');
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

  const changes=technologyChanges(before,data);
  if(Object.keys(changes).length)await logTechnologyActivity(projectId,userId,'technology.updated',{
    technology_id:technologyId,title:data.technology?.name||before.technology?.name||'Technology',changes,
  });
  return data;
}
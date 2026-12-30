import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';

import {
  createDraftSchema,
  updateProjectSchema,
  addTechnologySchema,
} from '../validators/project.js';

import * as projectService from '../services/projectService.js';
import * as technologyService from '../services/technologyService.js';
import * as invitationService from '../services/invitationService.js';
import { deleteMyTasks, listMyTasks } from '../services/workspaceService.js';

const router = Router();

function createError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function requireUserId(req) {
  const userId = req.user?.id;

  if (!userId) {
    throw createError('Authentication is required.', 401);
  }

  return userId;
}

function requireParam(value, name) {
  if (!value || !String(value).trim()) {
    throw createError(`${name} is required.`, 400);
  }

  return String(value).trim();
}

// GET /api/v1/projects/faculty-options?q=...
router.get('/faculty-options', requireAuth, async (req, res, next) => {
  try {
    const q = z.string().trim().max(100).parse(req.query.q || '');
    const faculty = await projectService.projectFacultyOptions(requireUserId(req), q);
    return res.json({ faculty });
  } catch (err) { return next(err); }
});

// POST /api/v1/projects/drafts
router.post('/drafts', requireAuth, async (req, res, next) => {
  try {
    const userId = requireUserId(req);
    const payload = createDraftSchema.parse(req.body);
    const project = await projectService.createDraft(userId, payload);

    return res.status(201).json({ project });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/projects/my-tasks
router.get('/my-tasks', requireAuth, async (req, res, next) => {
  try {
    const tasks = await listMyTasks(requireUserId(req));
    return res.json({ tasks });
  } catch (err) {
    return next(err);
  }
});

const bulkDeleteTasksSchema = z.object({
  task_ids: z.array(z.string().uuid()).min(1).max(100),
});

// POST /api/v1/projects/my-tasks/bulk-delete
router.post('/my-tasks/bulk-delete', requireAuth, async (req, res, next) => {
  try {
    const { task_ids } = bulkDeleteTasksSchema.parse(req.body);
    const deletedCount = await deleteMyTasks(requireUserId(req), task_ids);
    return res.json({ deleted_count: deletedCount });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/projects
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const projects = await projectService.listMyProjects(
      requireUserId(req),
    );

    return res.json({ projects });
  } catch (err) {
    return next(err);
  }
});

// Join by ID is now a request, not a membership write.
// Requires the matching projectService join-request implementation and migration.
const joinRequestSchema = z.object({
  project_code: z.string().trim().min(1).max(80),
});
const joinDecisionSchema = z.object({
  decision: z.enum(['approve', 'reject']),
});

// POST /api/v1/projects/join
router.post('/join', requireAuth, async (req, res, next) => {
  try {
    const userId = requireUserId(req);
    const { project_code } = joinRequestSchema.parse(req.body || {});
    const result = await projectService.requestJoinByProjectCode(userId, project_code);
    res.set('Cache-Control', 'private, no-store');
    return res.status(result.status === 'pending' ? 202 : 200).json(result);
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/projects/join-requests
// The service returns { received, sent }, scoped to the authenticated user.
router.get('/join-requests', requireAuth, async (req, res, next) => {
  try {
    const requests = await projectService.listProjectJoinRequests(requireUserId(req));
    res.set('Cache-Control', 'private, no-store');
    return res.json(requests);
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/projects/join-requests/:requestId/decision
// Owner authorization, request state and membership limits are enforced in the service/DB.
router.post('/join-requests/:requestId/decision', requireAuth, async (req, res, next) => {
  try {
    const userId = requireUserId(req);
    const requestId = z.string().uuid().parse(req.params.requestId);
    const { decision } = joinDecisionSchema.parse(req.body || {});
    const result = await projectService.decideProjectJoinRequest(userId, requestId, decision);
    res.set('Cache-Control', 'private, no-store');
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

router.delete(['/join-requests','/join-requests/:requestId'], requireAuth, async (req,res,next) => {
  try {
    const direction = z.enum(['received','sent']).parse(req.query.direction);
    const id = req.params.requestId ? z.string().uuid().parse(req.params.requestId) : null;
    const result = await projectService.deleteProjectJoinRequests(requireUserId(req),direction,id);
    res.set('Cache-Control','private, no-store');
    return res.json(result);
  } catch(err) { return next(err); }
});

// GET /api/v1/projects/lookup/:code
router.get('/lookup/:code', requireAuth, async (req, res, next) => {
  try {
    const code = requireParam(req.params.code, 'Project code');
    const project = await projectService.lookupProjectByCode(code, requireUserId(req));

    if (!project) {
      return res.status(404).json({
        error: {
          code: 'NOT_FOUND',
          message: 'Project not found.',
        },
      });
    }

    res.set('Cache-Control', 'private, no-store');
    return res.json({ project });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/projects/:id/invitations
router.get('/:id/invitations', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');
    const userId = requireUserId(req);

    const invitations = await invitationService.listProjectInvitations(
      projectId,
      userId,
    );

    return res.json({ invitations });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/projects/:id/invitations
router.post('/:id/invitations', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');
    const userId = requireUserId(req);

    const result = await invitationService.createInvitation(
      projectId,
      userId,
      req.body || {},
    );

    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/projects/:id/members
router.get('/:id/members', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');
    const project = await projectService.getProjectById(
      projectId,
      requireUserId(req),
    );

    return res.json({
      members: project.members || [],
      roster: project.roster || [],
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/projects/:id/roster
router.post('/:id/roster', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');
    const userId = requireUserId(req);

    if (!Array.isArray(req.body?.members)) {
      throw createError('Members must be provided as an array.', 400);
    }

    const roster = await projectService.saveRoster(
      projectId,
      userId,
      req.body.members,
    );

    return res.json({ roster });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/projects/:id/members/:studentId/remove
router.post(
  '/:id/members/:studentId/remove',
  requireAuth,
  async (req, res, next) => {
    try {
      const projectId = requireParam(req.params.id, 'Project ID');
      const studentId = requireParam(req.params.studentId, 'Student ID');

      await projectService.kickMember(
        projectId,
        requireUserId(req),
        studentId,
      );

      return res.json({ success: true });
    } catch (err) {
      return next(err);
    }
  },
);

// GET /api/v1/projects/:id
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');
    const project = await projectService.getProjectById(
      projectId,
      requireUserId(req),
    );

    return res.json({ project });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/projects/:id
router.patch('/:id', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');
    const payload = updateProjectSchema.parse(req.body);

    const project = await projectService.updateProject(
      projectId,
      requireUserId(req),
      payload,
    );

    return res.json({ project });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/v1/projects/:id
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');

    await projectService.deleteProject(
      projectId,
      requireUserId(req),
    );

    return res.json({
      success: true,
      message: 'Project deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/projects/:id/finalize
router.post('/:id/finalize', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');
    const project = await projectService.finalizeProject(projectId, requireUserId(req));
    return res.json({ project });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/projects/:id/submit
router.post('/:id/submit', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');

    const { faculty_ids } = z.object({ faculty_ids: z.array(z.string().uuid()).default([]) }).parse(req.body || {});
    const project = await projectService.submitProject(projectId, requireUserId(req), faculty_ids);

    return res.json({ project });
  } catch (err) {
    return next(err);
  }
});

// POST /api/v1/projects/:id/technologies
router.post('/:id/technologies', requireAuth, async (req, res, next) => {
  try {
    const projectId = requireParam(req.params.id, 'Project ID');
    const payload = addTechnologySchema.parse(req.body);

    const technology = await technologyService.addProjectTechnology(
      projectId,
      requireUserId(req),
      payload,
    );

    return res.status(201).json({ technology });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/projects/:id/technologies/:technologyId
router.patch(
  '/:id/technologies/:technologyId',
  requireAuth,
  async (req, res, next) => {
    try {
      const projectId = requireParam(req.params.id, 'Project ID');
      const technologyId = requireParam(
        req.params.technologyId,
        'Technology ID',
      );

      const technology = await technologyService.updateProjectTechnology(
        projectId,
        technologyId,
        requireUserId(req),
        req.body,
      );

      return res.json({ technology });
    } catch (err) {
      return next(err);
    }
  },
);

// DELETE /api/v1/projects/:id/technologies/:technologyId
router.delete(
  '/:id/technologies/:technologyId',
  requireAuth,
  async (req, res, next) => {
    try {
      const projectId = requireParam(req.params.id, 'Project ID');
      const technologyId = requireParam(
        req.params.technologyId,
        'Technology ID',
      );

      await technologyService.removeProjectTechnology(
        projectId,
        technologyId,
        requireUserId(req),
      );

      return res.json({ success: true });
    } catch (err) {
      return next(err);
    }
  },
);

export default router;
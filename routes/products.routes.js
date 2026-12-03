import { Router } from 'express';
import * as controller from '../controllers/products.controller.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Lectura pública; escrituras protegidas por JWT y rol admin.
router.get('/', controller.list);
router.get('/:id', controller.detail);
router.post('/create', requireAuth, requireAdmin, controller.create);
router.put('/:id', requireAuth, requireAdmin, controller.update);
router.delete('/:id', requireAuth, requireAdmin, controller.remove);

export default router;

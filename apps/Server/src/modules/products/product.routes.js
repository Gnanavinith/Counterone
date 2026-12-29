import { Router } from 'express';
import { z } from 'zod';
import { PERMISSIONS, productSchema } from '@garment-suite/shared';
import { authenticate } from '../../middleware/authenticate.js';
import { tenantScope } from '../../middleware/tenantScope.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import * as productController from './product.controller.js';

const nameSchema = z.object({
  name: z.string().trim().min(1).max(100),
  parentId: z.string().optional(),
});

const router = Router();
router.use(authenticate, tenantScope);

router.get('/categories', authorize(PERMISSIONS.PRODUCT_READ), productController.listCategories);
router.post(
  '/categories',
  authorize(PERMISSIONS.PRODUCT_WRITE),
  validate(nameSchema),
  productController.createCategory
);
router.get('/brands', authorize(PERMISSIONS.PRODUCT_READ), productController.listBrands);
router.post(
  '/brands',
  authorize(PERMISSIONS.PRODUCT_WRITE),
  validate(nameSchema),
  productController.createBrand
);

router.get('/', authorize(PERMISSIONS.PRODUCT_READ), productController.list);
router.get('/lookup', authorize(PERMISSIONS.PRODUCT_READ), productController.lookup);
router.post(
  '/',
  authorize(PERMISSIONS.PRODUCT_WRITE),
  validate(productSchema),
  productController.create
);
router.get('/:id', authorize(PERMISSIONS.PRODUCT_READ), productController.getById);
router.patch(
  '/:id',
  authorize(PERMISSIONS.PRODUCT_WRITE),
  validate(productSchema),
  productController.update
);
router.delete('/:id', authorize(PERMISSIONS.PRODUCT_WRITE), productController.remove);

export default router;

import { Router } from 'express';
import {
  getFoods,
  getFoodByIdOrSlug,
  createFood,
  updateFood,
  deleteFood,
  uploadFoodImage,
} from '../controllers/foodController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';

const router = Router();

router.get('/', getFoods);
router.get('/:idOrSlug', getFoodByIdOrSlug);

router.post('/upload', authenticate, requireAdmin, uploadSingleImage, uploadFoodImage);
router.post('/', authenticate, requireAdmin, uploadSingleImage, createFood);
router.put('/:id', authenticate, requireAdmin, uploadSingleImage, updateFood);
router.delete('/:id', authenticate, requireAdmin, deleteFood);

export default router;

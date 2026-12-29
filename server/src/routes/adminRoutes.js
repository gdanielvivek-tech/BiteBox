import { Router } from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  getDashboardStats,
  getCustomersAdmin,
  getCustomerOrdersAdmin,
} from '../controllers/adminController.js';
import { getAllOrdersAdmin, updateOrderStatusAdmin } from '../controllers/orderController.js';
import {
  getAllCouponsAdmin,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import {
  getAllReviewsAdmin,
  updateReviewAdmin,
  deleteReviewAdmin,
} from '../controllers/reviewController.js';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/orders', getAllOrdersAdmin);
router.patch('/orders/:id/status', updateOrderStatusAdmin);
router.get('/customers', getCustomersAdmin);
router.get('/customers/:id/orders', getCustomerOrdersAdmin);

router.get('/coupons', getAllCouponsAdmin);
router.post('/coupons', createCoupon);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);

router.get('/reviews', getAllReviewsAdmin);
router.patch('/reviews/:id', updateReviewAdmin);
router.delete('/reviews/:id', deleteReviewAdmin);

export default router;

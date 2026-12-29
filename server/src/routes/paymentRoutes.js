import { Router } from 'express';
import { getPaymentConfig, createRazorpayOrder } from '../controllers/paymentController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/config', getPaymentConfig);
router.post('/razorpay/order', authenticate, createRazorpayOrder);

export default router;

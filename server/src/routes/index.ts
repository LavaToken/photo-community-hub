import { Router } from 'express';
import locationRoutes from './locations';
import weatherRoutes from './weather';
import photoRoutes from './photos';
import userRoutes from './users';

const router = Router();

router.use('/locations', locationRoutes);
router.use('/weather', weatherRoutes);
router.use('/photos', photoRoutes);
router.use('/users', userRoutes);

export default router;

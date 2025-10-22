'use strict';

import express from 'express';
import { createUser, getUser, getUsers, deleteUser, updateUser } from '../controllers/userController.js';

const router = express.Router();

router.get('/', getUsers);
router.get('/:userId', getUser);
router.post('/', createUser);
router.put('/:userId', updateUser);
router.delete('/:userId', deleteUser);

export default router;
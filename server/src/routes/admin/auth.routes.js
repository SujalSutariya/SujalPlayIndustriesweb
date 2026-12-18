import { Router } from "express";


import {

    adminLoginController

} from "../../controllers/adminAuth.controller.js";


import {

    preventAdminAuthCaching,

    requireAdminOrigin,

    requireAdminJSON,

    adminLoginRateLimiter

} from "../../middleware/adminAuthSecurity.js";


const router = Router();


// ========================================
// ADMIN LOGIN
// ========================================

router.post(

    "/login",

    preventAdminAuthCaching,

    requireAdminOrigin,

    adminLoginRateLimiter,

    requireAdminJSON,

    adminLoginController

);


export default router;
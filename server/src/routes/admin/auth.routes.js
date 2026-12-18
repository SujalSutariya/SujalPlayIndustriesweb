import { Router } from "express";

import cookieParser from "cookie-parser";


import {

    adminLoginController

} from "../../controllers/adminAuth.controller.js";


import {

    refreshAdminController,

    logoutAdminController

} from "../../controllers/adminSession.controller.js";


import {

    getCurrentAdminController

} from "../../controllers/adminProfile.controller.js";


import {

    requireAdminAuth

} from "../../middleware/requireAdminAuth.js";


import {

    preventAdminAuthCaching,

    requireAdminOrigin,

    requireAdminJSON,

    adminLoginRateLimiter,

    adminRefreshRateLimiter

} from "../../middleware/adminAuthSecurity.js";


const router = Router();


// ========================================
// COOKIE PARSER
// ========================================

router.use(cookieParser());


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


// ========================================
// REFRESH ADMIN SESSION
// ========================================

router.post(

    "/refresh",

    preventAdminAuthCaching,

    requireAdminOrigin,

    adminRefreshRateLimiter,

    refreshAdminController

);


// ========================================
// GET CURRENT ADMIN PROFILE
// ========================================

router.get(

    "/me",

    preventAdminAuthCaching,

    requireAdminOrigin,

    requireAdminAuth,

    getCurrentAdminController

);


// ========================================
// ADMIN LOGOUT
// ========================================

router.post(

    "/logout",

    preventAdminAuthCaching,

    requireAdminOrigin,

    logoutAdminController

);


export default router;
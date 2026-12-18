
import { Router } from "express";

import publicRoutes from "./public/index.js";

import {
    API_CONFIG
} from "../constants/api.constants.js";

import {
    sendSuccess
} from "../utils/ApiResponse.js";

import adminAuthRoutes from "./admin/auth.routes.js";

import { env } from "../config/env.js";

const router = Router();

router.get("/", (req, res) => {

    return sendSuccess(res, {

        message:
            "Welcome to the Sujal Play Industries API.",

        data: {
            name: API_CONFIG.NAME,
            version: API_CONFIG.VERSION,
            status: "available"
        }

    });

});

router.use("/public", publicRoutes);

// ========================================
// ADMIN AUTHENTICATION ROUTES
// ========================================

if (env.NODE_ENV === "development") {

    router.use(
        "/admin/auth",
        adminAuthRoutes
    );

}


export default router;

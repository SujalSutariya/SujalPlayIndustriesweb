import { Router } from "express";

import cookieParser from "cookie-parser";

import authRoutes from "./auth.routes.js";

import { requireAdminAuth } from "../../middleware/requireAdminAuth.js";

import {
  requireAdminOrigin,
  preventAdminAuthCaching,
} from "../../middleware/adminAuthSecurity.js";

import { requirePermission } from "../../middleware/requirePermission.js";

import { PERMISSIONS } from "../../config/adminPermissions.js";

import { getAdminPermissionsController } from "../../controllers/adminPermissions.controller.js";

import { getAuditLogsController } from "../../controllers/audit.controller.js";

import mediaRoutes from "./media.routes.js";

import workspace from "./workspace.js";
import dashboardRoutes from "./dashboard.routes.js";

const router = Router();

// ========================================
// AUTHENTICATION ROUTES
// ========================================

router.use(
  "/auth",

  authRoutes,
);

// ========================================
// PROTECT ALL FOLLOWING ADMIN ROUTES
// ========================================

router.use(cookieParser());

router.use(preventAdminAuthCaching);

router.use(requireAdminOrigin);

router.use(requireAdminAuth);

// ========================================
// ADMIN DASHBOARD
// ========================================

router.use("/dashboard", dashboardRoutes);
router.use("/workspace", workspace);

// ========================================
// ADMIN PERMISSIONS
// ========================================

router.get(
  "/permissions",

  requirePermission(PERMISSIONS.DASHBOARD_VIEW),

  getAdminPermissionsController,
);

// ========================================
// ADMIN AUDIT LOGS
// ========================================

router.get(
  "/audit-logs",

  requirePermission(PERMISSIONS.AUDIT_VIEW),

  getAuditLogsController,
);

// ========================================
// FUTURE ADMIN ROUTES
// ========================================

// router.use("/dashboard", dashboardRoutes);

// router.use("/products", productRoutes);

// router.use("/categories", categoryRoutes);

router.use("/media", mediaRoutes);

// router.use("/enquiries", enquiryRoutes);

// router.use("/settings", settingsRoutes);

// router.use("/users", adminUserRoutes);

export default router;

import { Router } from "express";
import { prisma } from "../../config/database.js";
import { hasPermission } from "../../config/adminPermissions.js";
import { makeWorkspace } from "./workspaceService.js";
export default makeWorkspace(Router(), prisma, hasPermission);

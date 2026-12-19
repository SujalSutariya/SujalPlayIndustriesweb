import { Router } from "express";


import {

    PERMISSIONS

} from "../../config/adminPermissions.js";


import {

    requirePermission

} from "../../middleware/requirePermission.js";


import {

    mediaUploadRateLimiter,

    requireMediaMultipart,

    limitConcurrentUploads,

    uploadSingleMedia

} from "../../middleware/mediaUpload.js";


import {

    uploadAdminMediaController

} from "../../controllers/mediaUpload.controller.js";


const router = Router();


// ========================================
// PROTECTED MEDIA UPLOAD
// ========================================

router.post(

    "/upload",

    requirePermission(
        PERMISSIONS.MEDIA_MANAGE
    ),

    mediaUploadRateLimiter,

    requireMediaMultipart,

    limitConcurrentUploads,

    uploadSingleMedia,

    uploadAdminMediaController

);


export default router;
import { Router } from "express";


import {

    PERMISSIONS

} from "../../config/adminPermissions.js";


import {

    requirePermission

} from "../../middleware/requirePermission.js";


import {

    requireAdminJSON

} from "../../middleware/adminAuthSecurity.js";


import {

    mediaUploadRateLimiter,

    requireMediaMultipart,

    limitConcurrentUploads,

    uploadSingleMedia

} from "../../middleware/mediaUpload.js";


import {

    uploadAdminMediaController

} from "../../controllers/mediaUpload.controller.js";


import {

    getMediaLibraryController,

    getMediaDetailsController,

    getMediaPreviewController,

    updateMediaController

} from "../../controllers/media.controller.js";


const router = Router();


// ========================================
// MEDIA UPLOAD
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


// ========================================
// MEDIA LIBRARY
// ========================================

router.get(

    "/",

    requirePermission(
        PERMISSIONS.MEDIA_VIEW
    ),

    getMediaLibraryController

);


// ========================================
// MEDIA PREVIEW
// ========================================

router.get(

    "/:id/preview",

    requirePermission(
        PERMISSIONS.MEDIA_VIEW
    ),

    getMediaPreviewController

);


// ========================================
// MEDIA DETAILS
// ========================================

router.get(

    "/:id",

    requirePermission(
        PERMISSIONS.MEDIA_VIEW
    ),

    getMediaDetailsController

);


// ========================================
// UPDATE MEDIA INFORMATION
// ========================================

router.patch(

    "/:id",

    requirePermission(
        PERMISSIONS.MEDIA_MANAGE
    ),

    requireAdminJSON,

    updateMediaController

);


export default router;
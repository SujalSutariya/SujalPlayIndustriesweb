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

import {

    getMediaUsageController,

    archiveMediaController

} from "../../controllers/mediaManagement.controller.js";

import {

    publishMediaController,

    replaceMediaController

} from "../../controllers/mediaPublishing.controller.js";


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

// ========================================
// PUBLISH PRIVATE MEDIA
// ========================================

router.post(

    "/:id/publish",

    requirePermission(

        PERMISSIONS.MEDIA_MANAGE

    ),

    requireAdminJSON,

    publishMediaController

);


// ========================================
// REPLACE PUBLISHED MEDIA
// ========================================

router.post(

    "/:id/replace",

    requirePermission(

        PERMISSIONS.MEDIA_MANAGE

    ),

    requireAdminJSON,

    replaceMediaController

);



export default router;

// ========================================
// CHECK MEDIA USAGE
// ========================================

router.get(

    "/:id/usage",

    requirePermission(

        PERMISSIONS.MEDIA_VIEW

    ),

    getMediaUsageController

);


// ========================================
// ARCHIVE UNUSED MEDIA
// ========================================

router.post(

    "/:id/archive",

    requirePermission(

        PERMISSIONS.MEDIA_MANAGE

    ),

    requireAdminJSON,

    archiveMediaController

);
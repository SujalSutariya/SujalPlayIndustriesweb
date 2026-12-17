
import { Router } from "express";

import {

    getGallery,

    getCategories

} from "../../controllers/public/gallery.controller.js";

import {
    galleryQuerySchema
} from "../../validators/gallery.validator.js";

import {
    validateRequest
} from "../../middleware/validateRequest.js";


const router = Router();


// ==========================================
// GALLERY CATEGORIES
// ==========================================

router.get(

    "/categories",

    getCategories

);


// ==========================================
// PUBLIC GALLERY LIST
// ==========================================

router.get(

    "/",

    validateRequest({

        query: galleryQuerySchema

    }),

    getGallery

);


export default router;

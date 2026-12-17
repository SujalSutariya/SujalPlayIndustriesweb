
import { Router } from "express";

import {

    getCategories,

    getCategory,

    getSubcategories,

    getSubcategory

} from "../../controllers/public/category.controller.js";

import {

    validateRequest

} from "../../middleware/validateRequest.js";

import {

    categoryQuerySchema,

    categoryParamsSchema,

    subcategoryParamsSchema

} from "../../validators/catalogue.validator.js";


const router = Router();


// ==========================================
// ALL CATEGORIES
// ==========================================

router.get(

    "/",

    validateRequest({

        query: categoryQuerySchema

    }),

    getCategories

);


// ==========================================
// CATEGORY SUBCOLLECTIONS
// ==========================================

router.get(

    "/:slug/subcategories",

    validateRequest({

        params: categoryParamsSchema,

        query: categoryQuerySchema

    }),

    getSubcategories

);


// ==========================================
// INDIVIDUAL SUBCATEGORY
// ==========================================

router.get(

    "/:slug/subcategories/:subcategorySlug",

    validateRequest({

        params: subcategoryParamsSchema,

        query: categoryQuerySchema

    }),

    getSubcategory

);


// ==========================================
// INDIVIDUAL CATEGORY
// ==========================================

router.get(

    "/:slug",

    validateRequest({

        params: categoryParamsSchema,

        query: categoryQuerySchema

    }),

    getCategory

);


export default router;

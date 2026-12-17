
import { Router } from "express";

import {

    getProducts,

    getFeatured,

    getProductDetails,

    getRelated

} from "../../controllers/public/product.controller.js";

import {

    productListQuerySchema,

    featuredProductQuerySchema,

    productDetailsParamsSchema,

    productDetailsQuerySchema,

    relatedProductsQuerySchema

} from "../../validators/catalogue.validator.js";

import {

    validateRequest

} from "../../middleware/validateRequest.js";


const router = Router();


// ==========================================
// FEATURED PRODUCTS
// ==========================================

router.get(

    "/featured",

    validateRequest({

        query: featuredProductQuerySchema

    }),

    getFeatured

);


// ==========================================
// ALL PRODUCTS
// ==========================================

router.get(

    "/",

    validateRequest({

        query: productListQuerySchema

    }),

    getProducts

);


// ==========================================
// RELATED PRODUCTS
// ==========================================

router.get(

    "/:category/:slug/related",

    validateRequest({

        params: productDetailsParamsSchema,

        query: relatedProductsQuerySchema

    }),

    getRelated

);


// ==========================================
// PRODUCT DETAILS
// ==========================================

router.get(

    "/:category/:slug",

    validateRequest({

        params: productDetailsParamsSchema,

        query: productDetailsQuerySchema

    }),

    getProductDetails

);


export default router;


import {

    getPublicProducts,

    getFeaturedProducts,

    getPublicProductDetails,

    getRelatedProducts

} from "../../services/public/product.service.js";

import {

    sendSuccess

} from "../../utils/ApiResponse.js";


// ==========================================
// PUBLIC PRODUCT LIST
// ==========================================

export async function getProducts(req, res) {

    const query =
        req.validated.query;

    const result =
        await getPublicProducts(query);


    return sendSuccess(res, {

        data: result.data,

        meta: result.meta,

        message:

            "Products retrieved successfully."

    });

}


// ==========================================
// FEATURED PRODUCTS
// ==========================================

export async function getFeatured(req, res) {

    const query =
        req.validated.query;

    const data =
        await getFeaturedProducts(query);


    return sendSuccess(res, {

        data,

        message:

            "Featured products retrieved successfully.",

        meta: {

            total: data.length

        }

    });

}


// ==========================================
// INDIVIDUAL PRODUCT DETAILS
// ==========================================

export async function getProductDetails(req, res) {

    const {

        category,

        slug

    } = req.validated.params;


    const {

        language

    } = req.validated.query;


    const data =
        await getPublicProductDetails(

            category,

            slug,

            language

        );


    return sendSuccess(res, {

        data,

        message:

            "Product details retrieved successfully."

    });

}


// ==========================================
// RELATED PRODUCTS
// ==========================================

export async function getRelated(req, res) {

    const {

        category,

        slug

    } = req.validated.params;


    const query =
        req.validated.query;


    const data =
        await getRelatedProducts(

            category,

            slug,

            query

        );


    return sendSuccess(res, {

        data,

        message:

            "Related products retrieved successfully.",

        meta: {

            total: data.length

        }

    });

}

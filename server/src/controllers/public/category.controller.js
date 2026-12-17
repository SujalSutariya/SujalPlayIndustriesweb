
import {

    getPublicCategories,

    getPublicCategory,

    getPublicSubcategories,

    getPublicSubcategory

} from "../../services/public/category.service.js";

import {

    sendSuccess

} from "../../utils/ApiResponse.js";


// ==========================================
// GET ALL CATEGORIES
// ==========================================

export async function getCategories(req, res) {

    const { language } = req.validated.query;

    const data =
        await getPublicCategories(language);

    return sendSuccess(res, {

        data,

        message:
            "Product categories retrieved successfully.",

        meta: {
            total: data.length
        }

    });

}


// ==========================================
// GET INDIVIDUAL CATEGORY
// ==========================================

export async function getCategory(req, res) {

    const { slug } = req.validated.params;

    const { language } = req.validated.query;

    const data =
        await getPublicCategory(

            slug,

            language

        );

    return sendSuccess(res, {

        data,

        message:
            "Product category retrieved successfully."

    });

}


// ==========================================
// GET CATEGORY SUBCATEGORIES
// ==========================================

export async function getSubcategories(req, res) {

    const { slug } = req.validated.params;

    const { language } = req.validated.query;

    const data =
        await getPublicSubcategories(

            slug,

            language

        );

    return sendSuccess(res, {

        data,

        message:
            "Subcategories retrieved successfully.",

        meta: {
            total: data.length
        }

    });

}


// ==========================================
// GET INDIVIDUAL SUBCATEGORY
// ==========================================

export async function getSubcategory(req, res) {

    const {

        slug,

        subcategorySlug

    } = req.validated.params;


    const { language } = req.validated.query;


    const data =
        await getPublicSubcategory(

            slug,

            subcategorySlug,

            language

        );


    return sendSuccess(res, {

        data,

        message:
            "Subcategory retrieved successfully."

    });

}

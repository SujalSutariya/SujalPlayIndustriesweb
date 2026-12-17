
import { Router } from "express";

import {

    getSeoPages,

    getSeoPage

} from "../../controllers/public/seo.controller.js";

import {
    validateRequest
} from "../../middleware/validateRequest.js";

import {
    seoPageParamsSchema
} from "../../validators/company.validator.js";


const router = Router();


router.get(
    "/",
    getSeoPages
);


router.get(

    "/:pageKey",

    validateRequest({

        params: seoPageParamsSchema

    }),

    getSeoPage

);


export default router;

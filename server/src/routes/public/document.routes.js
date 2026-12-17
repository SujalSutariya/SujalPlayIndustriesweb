
import { Router } from "express";

import {

    getDocuments,

    getDocument

} from "../../controllers/public/document.controller.js";

import {
    validateRequest
} from "../../middleware/validateRequest.js";

import {
    documentTypeParamsSchema
} from "../../validators/company.validator.js";


const router = Router();


router.get(
    "/",
    getDocuments
);


router.get(

    "/:type",

    validateRequest({

        params: documentTypeParamsSchema

    }),

    getDocument

);


export default router;

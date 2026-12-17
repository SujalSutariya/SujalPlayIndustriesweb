
import { Router } from "express";

import {

    submitEnquiry

} from "../../controllers/public/enquiry.controller.js";

import {

    createEnquirySchema

} from "../../validators/enquiry.validator.js";

import {

    validateRequest

} from "../../middleware/validateRequest.js";


const router = Router();


// ==========================================
// PUBLIC ENQUIRY SUBMISSION
// ==========================================

router.post(

    "/",

    validateRequest({

        body: createEnquirySchema

    }),

    submitEnquiry

);


export default router;

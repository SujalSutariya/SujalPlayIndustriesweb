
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

import {

    enquiryRateLimiter,

    preventEnquiryCaching,

    requireEnquiryJson,

    validateEnquirySize,

    checkEnquiryHoneypot

} from "../../middleware/enquirySecurity.js";


const router = Router();


// ==========================================
// SECURE PUBLIC ENQUIRY SUBMISSION
// ==========================================

router.post(

    "/",

    preventEnquiryCaching,

    enquiryRateLimiter,

    requireEnquiryJson,

    validateEnquirySize,

    validateRequest({

        body: createEnquirySchema

    }),

    checkEnquiryHoneypot,

    submitEnquiry

);


export default router;

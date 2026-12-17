
import { Router } from "express";

import {

    getClients,

    getIndustries,

    getIndustry,

    getTestimonials

} from "../../controllers/public/engagement.controller.js";

import {

    clientListQuerySchema,

    engagementQuerySchema,

    industryParamsSchema,

    testimonialQuerySchema

} from "../../validators/engagement.validator.js";

import {
    validateRequest
} from "../../middleware/validateRequest.js";


const clientRouter = Router();

const industryRouter = Router();

const testimonialRouter = Router();


// ==========================================
// CLIENTELE ROUTES
// ==========================================

clientRouter.get(

    "/",

    validateRequest({

        query: clientListQuerySchema

    }),

    getClients

);


// ==========================================
// INDUSTRY ROUTES
// ==========================================

industryRouter.get(

    "/",

    validateRequest({

        query: engagementQuerySchema

    }),

    getIndustries

);


industryRouter.get(

    "/:slug",

    validateRequest({

        params: industryParamsSchema,

        query: engagementQuerySchema

    }),

    getIndustry

);


// ==========================================
// TESTIMONIAL ROUTES
// ==========================================

testimonialRouter.get(

    "/",

    validateRequest({

        query: testimonialQuerySchema

    }),

    getTestimonials

);


// ==========================================
// EXPORT ROUTERS
// ==========================================

export {

    clientRouter,

    industryRouter,

    testimonialRouter

};

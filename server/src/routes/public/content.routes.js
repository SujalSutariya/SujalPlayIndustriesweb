
import { Router } from "express";

import {

    getHomepage,

    getHomepageSection,

    getAbout,

    getAboutSection

} from "../../controllers/public/content.controller.js";

import {

    contentQuerySchema,

    contentSectionParamsSchema

} from "../../validators/content.validator.js";

import {

    validateRequest

} from "../../middleware/validateRequest.js";


const homepageRouter = Router();

const aboutRouter = Router();


// ==========================================
// HOMEPAGE ROUTES
// ==========================================

homepageRouter.get(

    "/",

    validateRequest({

        query: contentQuerySchema

    }),

    getHomepage

);


homepageRouter.get(

    "/:sectionKey",

    validateRequest({

        params: contentSectionParamsSchema,

        query: contentQuerySchema

    }),

    getHomepageSection

);


// ==========================================
// ABOUT US ROUTES
// ==========================================

aboutRouter.get(

    "/",

    validateRequest({

        query: contentQuerySchema

    }),

    getAbout

);


aboutRouter.get(

    "/:sectionKey",

    validateRequest({

        params: contentSectionParamsSchema,

        query: contentQuerySchema

    }),

    getAboutSection

);


// ==========================================
// EXPORT ROUTERS
// ==========================================

export {

    homepageRouter,

    aboutRouter

};

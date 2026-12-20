import {traffic} from "./traffic.js";

import { Router } from "express";

import { env } from "../../config/env.js";

import {

    getSystemInfo,

    testPagination

} from "../../controllers/public/system.controller.js";

import {

    publicListQuerySchema

} from "../../validators/common.validator.js";

import {

    validateRequest

} from "../../middleware/validateRequest.js";

import productRoutes from "./product.routes.js";

import {
    homepageRouter,
    aboutRouter
} from "./content.routes.js";

import {
    clientRouter,
    industryRouter,
    testimonialRouter
} from "./engagement.routes.js";

import projectRoutes from "./project.routes.js";

import galleryRoutes from "./gallery.routes.js";


// ==========================================
// PUBLIC MODULE ROUTES
// ==========================================

import companyRoutes from "./company.routes.js";

import documentRoutes from "./document.routes.js";

import seoRoutes from "./seo.routes.js";

import categoryRoutes from "./category.routes.js";

import presenceRoutes from "./presence.routes.js";

import enquiryRoutes from "./enquiry.routes.js";



const router = Router();
traffic(router);


// ==========================================
// SYSTEM INFORMATION
// ==========================================

router.get("/", getSystemInfo);


// ==========================================
// DEVELOPMENT TEST ENDPOINT
// ==========================================

if (env.NODE_ENV === "development") {

    router.get(

        "/test/pagination",

        validateRequest({

            query: publicListQuerySchema

        }),

        testPagination

    );

}


// ==========================================
// COMPANY MODULE
// ==========================================

router.use("/company", companyRoutes);


// ==========================================
// DOCUMENT MODULE
// ==========================================

router.use("/documents", documentRoutes);


// ==========================================
// SEO MODULE
// ==========================================

router.use("/seo", seoRoutes);


// ==========================================
// PRODUCT CATEGORIES MODULE
// ==========================================

router.use("/categories", categoryRoutes);



// ==========================================
// UPCOMING MODULES
// ==========================================

router.use("/products", productRoutes);

router.use("/homepage", homepageRouter);

router.use("/about", aboutRouter);

router.use("/clients", clientRouter);

router.use("/industries", industryRouter);

router.use("/testimonials", testimonialRouter);

router.use("/projects", projectRoutes);

router.use("/gallery", galleryRoutes);

router.use("/india-presence", presenceRoutes);

// Development-only enquiry submission.
// Production access will be enabled after
// enquiry-specific security is implemented.

if (env.NODE_ENV === "development") {

    router.use("/enquiries", enquiryRoutes);

}

// router.use("/enquiries", enquiryRoutes);


export default router;


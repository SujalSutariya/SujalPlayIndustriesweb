
import { Router } from "express";

import {

    getPresence,

    getLocations,

    getStatistics

} from "../../controllers/public/presence.controller.js";

import {
    presenceQuerySchema
} from "../../validators/presence.validator.js";

import {
    validateRequest
} from "../../middleware/validateRequest.js";


const router = Router();


// ==========================================
// INSTALLATION LOCATIONS
// ==========================================

router.get(

    "/locations",

    validateRequest({

        query: presenceQuerySchema

    }),

    getLocations

);


// ==========================================
// PRESENCE STATISTICS
// ==========================================

router.get(

    "/statistics",

    getStatistics

);


// ==========================================
// COMPLETE INDIA PRESENCE
// ==========================================

router.get(

    "/",

    validateRequest({

        query: presenceQuerySchema

    }),

    getPresence

);


export default router;

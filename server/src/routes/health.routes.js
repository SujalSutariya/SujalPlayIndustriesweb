
import { Router } from "express";

import {
    checkDatabaseHealth
} from "../config/database.js";


const router = Router();


/* =========================================
   SERVER LIVENESS
========================================= */

router.get("/live", (req, res) => {

    return res.status(200).json({

        success: true,

        service: "SPI Website API",

        status: "running",

        timestamp:
            new Date().toISOString()

    });

});


/* =========================================
   SERVER AND DATABASE READINESS
========================================= */

router.get("/", async (req, res) => {

    const database =
        await checkDatabaseHealth();

    const healthy =
        database.status === "connected";


    return res.status(
        healthy ? 200 : 503
    ).json({

        success: healthy,

        service: "SPI Website API",

        status:
            healthy
                ? "operational"
                : "degraded",

        database: database.status,

        timestamp:
            new Date().toISOString()

    });

});


export default router;

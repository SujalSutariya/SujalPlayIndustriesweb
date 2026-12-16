
import express from "express";

import cors from "cors";

import helmet from "helmet";

import { env } from "./config/env.js";

import healthRoutes from "./routes/health.routes.js";

import {

    notFoundHandler,

    errorHandler

} from "./middleware/errorHandler.js";


const app = express();


/* =========================================
   SECURITY
========================================= */

app.disable("x-powered-by");

app.use(helmet());


/* =========================================
   ALLOWED FRONTEND ORIGINS
========================================= */

const allowedOrigins = new Set([

    new URL(env.CLIENT_URL).origin,

    new URL(env.ADMIN_URL).origin

]);


app.use(cors({

    origin(origin, callback) {

        if (!origin || allowedOrigins.has(origin)) {

            return callback(null, true);

        }

        const error = new Error(
            "Origin is not allowed."
        );

        error.statusCode = 403;

        return callback(error);

    },

    methods: [

        "GET",
        "POST",
        "PATCH",
        "PUT",
        "DELETE",
        "OPTIONS"

    ],

    allowedHeaders: [

        "Content-Type",
        "Authorization"

    ]

}));


/* =========================================
   REQUEST PROCESSING
========================================= */

app.use(express.json({

    limit: "1mb"

}));

app.use(express.urlencoded({

    extended: false,

    limit: "1mb"

}));


/* =========================================
   API ROOT
========================================= */

app.get("/", (req, res) => {

    return res.status(200).json({

        success: true,

        service: "Sujal Play Industries API",

        version: "1.0.0",

        status: "running"

    });

});


/* =========================================
   API ROUTES
========================================= */

app.use(
    "/api/health",
    healthRoutes
);


/* FUTURE ROUTES

app.use("/api/public", publicRoutes);

app.use("/api/admin", adminRoutes);

*/


/* =========================================
   ERROR HANDLING
========================================= */

app.use(notFoundHandler);

app.use(errorHandler);


export default app;

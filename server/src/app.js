
import express from "express";

import cors from "cors";

import helmet from "helmet";

import { env } from "./config/env.js";

import { API_CONFIG } from "./constants/api.constants.js";

import healthRoutes from "./routes/health.routes.js";

import apiRoutes from "./routes/index.js";

import { requestId } from "./middleware/requestId.js";

import { requestLogger } from "./middleware/requestLogger.js";

import {

    notFoundHandler,

    errorHandler

} from "./middleware/errorHandler.js";

import { ApiError } from "./utils/ApiError.js";

import {
    createApiRateLimiter,
    handleBodyParserError
} from "./middleware/apiSecurity.js";


const app = express();



// ==========================================
// BASIC APPLICATION SECURITY
// ==========================================

app.disable("x-powered-by");

app.set("trust proxy", false);


// ==========================================
// REQUEST IDENTIFICATION AND LOGGING
// ==========================================

app.use(requestId);

app.use(requestLogger);


// ==========================================
// SECURITY HEADERS
// ==========================================

app.use(helmet());


// ==========================================
// CORS CONFIGURATION
// ==========================================

const allowedOrigins = new Set([

    new URL(env.CLIENT_URL).origin,

    new URL(env.ADMIN_URL).origin

]);


app.use(cors({

    origin(origin, callback) {

        if (!origin || allowedOrigins.has(origin)) {

            return callback(null, true);

        }

        return callback(

            ApiError.forbidden(
                "This website origin is not permitted."
            )

        );

    },

    credentials: true,


    methods: [

        "GET",

        "POST",

        "PUT",

        "PATCH",

        "DELETE",

        "OPTIONS"

    ],


    allowedHeaders: [

        "Content-Type",

        "Authorization"

    ],


    exposedHeaders: [

        "X-Request-ID"

    ]

    

}));

app.use("/api/v1", createApiRateLimiter());

// ==========================================
// REQUEST BODY PROCESSING
// ==========================================

app.use(express.json({

    limit: "1mb"

}));


app.use(express.urlencoded({

    extended: false,

    limit: "1mb"

}));


// ==========================================
// EXISTING SERVER ROOT
// ==========================================

app.get("/", (req, res) => {

    return res.status(200).json({

        success: true,

        service: "Sujal Play Industries API",

        version: "1.0.0",

        status: "running"

    });

});


// ==========================================
// EXISTING HEALTH CHECKS
// ==========================================

app.use(

    "/api/health",

    healthRoutes

);


// ==========================================
// VERSIONED APPLICATION APIs
// ==========================================

app.use(

    `/api/${API_CONFIG.VERSION}`,

    apiRoutes

);


// ==========================================
// ERROR HANDLING
// ==========================================

app.use(notFoundHandler);

app.use(errorHandler);


export default app;


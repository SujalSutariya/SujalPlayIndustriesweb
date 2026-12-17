
import { z } from "zod";

import {
    languageSchema,
    slugSchema
} from "./common.validator.js";


// ==========================================
// PUBLIC CONTENT QUERY
// ==========================================

export const engagementQuerySchema = z.object({

    language: languageSchema

}).strip();


// ==========================================
// CLIENT LIST QUERY
// ==========================================

export const clientListQuerySchema = z.object({

    language: languageSchema,

    limit: z.string()

        .regex(/^[1-9]\d*$/)

        .transform(Number)

        .pipe(
            z.number()
                .int()
                .min(1)
                .max(500)
        )

        .default(100),

    placement: z.enum([

        "all",

        "homepage",

        "about"

    ]).default("all")

}).strip();


// ==========================================
// INDUSTRY PARAMETERS
// ==========================================

export const industryParamsSchema = z.object({

    slug: slugSchema

}).strict();


// ==========================================
// TESTIMONIAL QUERY
// ==========================================

export const testimonialQuerySchema = z.object({

    language: languageSchema,

    limit: z.string()

        .regex(/^[1-9]\d*$/)

        .transform(Number)

        .pipe(
            z.number()
                .int()
                .min(1)
                .max(100)
        )

        .default(20),

    placement: z.enum([

        "all",

        "homepage"

    ]).default("all")

}).strip();

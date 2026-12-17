
import { z } from "zod";

import {
    languageSchema,
    slugSchema
} from "./common.validator.js";


// ==========================================
// PROJECT SECTORS
// ==========================================

export const PROJECT_SECTORS = Object.freeze({

    EDUCATION: "Educational Institutions",

    PUBLIC_PARK: "Public Parks & Gardens",

    RESIDENTIAL: "Residential Communities",

    INDUSTRIAL: "Industrial Facilities",

    CORPORATE: "Corporate Projects",

    GOVERNMENT: "Government Projects",

    CSR: "CSR Projects",

    COMMERCIAL: "Commercial Spaces"

});


// ==========================================
// PAGINATION VALIDATION
// ==========================================

function integerQuery(defaultValue, maximum) {

    return z.string()

        .regex(/^[1-9]\d*$/)

        .transform(Number)

        .pipe(
            z.number()
                .int()
                .min(1)
                .max(maximum)
        )

        .default(defaultValue);

}


// ==========================================
// PROJECT SORTING
// ==========================================

export const projectSortSchema = z.enum([

    "display-order",

    "newest",

    "oldest",

    "name-asc",

    "name-desc"

]).default("display-order");


// ==========================================
// PROJECT LIST QUERY
// ==========================================

export const projectListQuerySchema = z.object({

    page: integerQuery(1, 10000),

    limit: integerQuery(12, 100),

    search: z.string()
        .trim()
        .max(200)
        .optional(),

    sector: z.enum(
        Object.keys(PROJECT_SECTORS)
    ).optional(),

    state: z.string()
        .trim()
        .min(1)
        .max(150)
        .optional(),

    city: z.string()
        .trim()
        .min(1)
        .max(150)
        .optional(),

    featured: z.enum(["true", "false"])

        .transform(value => value === "true")

        .optional(),

    sort: projectSortSchema,

    language: languageSchema

}).strip();


// ==========================================
// FEATURED PROJECTS
// ==========================================

export const featuredProjectQuerySchema = z.object({

    limit: integerQuery(6, 30),

    language: languageSchema

}).strip();


// ==========================================
// PROJECT DETAILS PARAMETERS
// ==========================================

export const projectParamsSchema = z.object({

    slug: slugSchema

}).strict();


// ==========================================
// PROJECT DETAILS QUERY
// ==========================================

export const projectDetailsQuerySchema = z.object({

    language: languageSchema

}).strip();


// ==========================================
// RELATED PROJECTS
// ==========================================

export const relatedProjectQuerySchema = z.object({

    limit: integerQuery(4, 20),

    language: languageSchema

}).strip();

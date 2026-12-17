
import { z } from "zod";

import {
    slugSchema,
    languageSchema
} from "./common.validator.js";


// ==========================================
// CATEGORY QUERY VALIDATION
// ==========================================

export const categoryQuerySchema = z.object({

    language: languageSchema

}).strip();


// ==========================================
// CATEGORY SLUG VALIDATION
// ==========================================

export const categoryParamsSchema = z.object({

    slug: slugSchema

}).strict();


// ==========================================
// SUBCATEGORY SLUG VALIDATION
// ==========================================

export const subcategoryParamsSchema = z.object({

    slug: slugSchema,

    subcategorySlug: slugSchema

}).strict();

// ==========================================
// PRODUCT LISTING QUERY VALIDATION
// ==========================================

export const productSortSchema = z.enum([
    "display-order",
    "name-asc",
    "name-desc",
    "newest",
    "oldest"
]).default("display-order");


export const productListQuerySchema = z.object({

    page: z.string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(
            z.number().int().min(1).max(10000)
        )
        .default(1),

    limit: z.string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(
            z.number().int().min(1).max(100)
        )
        .default(20),

    search: z.string()
        .trim()
        .max(200)
        .optional(),

    category: slugSchema.optional(),

    subcategory: slugSchema.optional(),

    featured: z.enum(["true", "false"])
        .transform(value => value === "true")
        .optional(),

    sort: productSortSchema,

    language: languageSchema

}).strip();


// ==========================================
// FEATURED PRODUCTS QUERY
// ==========================================

export const featuredProductQuerySchema = z.object({

    limit: z.string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(
            z.number().int().min(1).max(30)
        )
        .default(8),

    language: languageSchema

}).strip();

// ==========================================
// PRODUCT DETAILS PARAMETERS
// ==========================================

export const productDetailsParamsSchema = z.object({

    category: slugSchema,

    slug: slugSchema

}).strict();


// ==========================================
// PRODUCT DETAILS QUERY
// ==========================================

export const productDetailsQuerySchema = z.object({

    language: languageSchema

}).strip();


// ==========================================
// RELATED PRODUCTS QUERY
// ==========================================

export const relatedProductsQuerySchema = z.object({

    limit: z.string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(
            z.number()
                .int()
                .min(1)
                .max(20)
        )
        .default(4),

    language: languageSchema

}).strip();

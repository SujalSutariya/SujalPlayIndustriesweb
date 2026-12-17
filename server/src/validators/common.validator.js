
import { z } from "zod";

import {
    API_CONFIG
} from "../constants/api.constants.js";


function positiveIntegerQuery(defaultValue, maximum) {

    return z.string()
        .regex(/^[1-9]\d*$/, "Must be a positive integer.")
        .transform(Number)
        .pipe(
            z.number()
                .int()
                .min(1)
                .max(maximum)
        )
        .default(String(defaultValue));

}


export const paginationSchema = z.object({

    page: positiveIntegerQuery(
        API_CONFIG.DEFAULT_PAGE,
        10000
    ),

    limit: positiveIntegerQuery(
        API_CONFIG.DEFAULT_LIMIT,
        API_CONFIG.MAX_LIMIT
    )

}).strict();


export const languageSchema = z.enum([

    "en",

    "hi",

    "gu"

]).default("en");


export const searchSchema = z.string()

    .trim()

    .max(200)

    .optional();


export const slugSchema = z.string()

    .trim()

    .min(1)

    .max(220)

    .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Invalid URL slug."
    );


export const uuidSchema = z.uuid();


export const sortDirectionSchema = z.enum([

    "asc",

    "desc"

]).default("asc");


export const publicListQuerySchema =
    paginationSchema.extend({

        search: searchSchema,

        language: languageSchema

    }).strict();

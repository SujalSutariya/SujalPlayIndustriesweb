
import { z } from "zod";

import {
    languageSchema
} from "./common.validator.js";


function integerQuery(defaultValue, maximum) {

    return z.string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(
            z.number().int().min(1).max(maximum)
        )
        .default(defaultValue);

}


export const galleryQuerySchema = z.object({

    page: integerQuery(1, 10000),

    limit: integerQuery(12, 100),

    category: z.string()
        .trim()
        .min(1)
        .max(100)
        .regex(/^[a-zA-Z0-9_-]+$/)
        .optional(),

    type: z.enum([
        "all",
        "image",
        "video"
    ]).default("all"),

    search: z.string()
        .trim()
        .max(200)
        .optional(),

    sort: z.enum([
        "display-order",
        "newest",
        "oldest"
    ]).default("display-order"),

    language: languageSchema

}).strip();

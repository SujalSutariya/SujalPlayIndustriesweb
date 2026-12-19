import { z } from "zod";


// ========================================
// MEDIA ID VALIDATION
// ========================================

export const mediaIdSchema = z.object({

    id: z.string().uuid()

}).strict();


// ========================================
// MEDIA LIBRARY QUERY VALIDATION
// ========================================

export const mediaListSchema = z.object({

    page: z.coerce.number()

        .int()

        .min(1)

        .max(10000)

        .default(1),


    limit: z.coerce.number()

        .int()

        .min(1)

        .max(100)

        .default(24),


    type: z.enum([

        "IMAGE",

        "DOCUMENT",

        "VIDEO"

    ]).optional(),


    search: z.string()

        .trim()

        .max(100)

        .optional(),


    visibility: z.enum([

        "public",

        "private"

    ]).optional()

}).strict();


// ========================================
// MEDIA METADATA UPDATE VALIDATION
// ========================================

export const mediaUpdateSchema = z.object({

    title: z.string()

        .trim()

        .max(200)

        .nullable()

        .optional(),


    altText: z.string()

        .trim()

        .max(300)

        .nullable()

        .optional()

})

.strict()

.refine(

    data =>

        data.title !== undefined ||

        data.altText !== undefined,

    {

        message:
            "At least one media field is required."

    }

);
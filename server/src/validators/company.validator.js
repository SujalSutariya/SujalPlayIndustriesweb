
import { z } from "zod";


// ==========================================
// PUBLIC DOCUMENT TYPE
// ==========================================

export const documentTypeParamsSchema =
    z.object({

        type: z.enum([

            "product-catalogue",

            "company-profile"

        ])

    }).strict();


// ==========================================
// PUBLIC SEO PAGE KEY
// ==========================================

export const seoPageParamsSchema =
    z.object({

        pageKey: z.string()

            .trim()

            .min(1)

            .max(150)

            .regex(
                /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                "Invalid page key."
            )

    }).strict();

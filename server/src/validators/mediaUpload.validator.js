import { z } from "zod";

import {

    isAllowedMediaFolder

} from "../config/storage.config.js";


// ========================================
// MEDIA UPLOAD VALIDATION
// ========================================

export const mediaUploadSchema = z.object({

    folder: z.string()

        .trim()

        .min(1)

        .max(50)

        .refine(

            isAllowedMediaFolder,

            {

                message: "Invalid media folder."

            }

        )

}).strict();
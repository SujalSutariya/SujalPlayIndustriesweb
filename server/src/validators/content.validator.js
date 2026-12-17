
import { z } from "zod";

import {
    languageSchema,
    slugSchema
} from "./common.validator.js";


// ==========================================
// PUBLIC CONTENT QUERY VALIDATION
// ==========================================

export const contentQuerySchema = z.object({

    language: languageSchema

}).strip();


// ==========================================
// INDIVIDUAL SECTION PARAMETERS
// ==========================================

export const contentSectionParamsSchema = z.object({

    sectionKey: slugSchema

}).strict();

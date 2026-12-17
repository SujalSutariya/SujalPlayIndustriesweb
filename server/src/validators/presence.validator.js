
import { z } from "zod";

import {
    languageSchema
} from "./common.validator.js";


// ==========================================
// INDIA PRESENCE QUERY
// ==========================================

export const presenceQuerySchema = z.object({

    language: languageSchema

}).strip();

import { z } from "zod";


// ========================================
// ADMIN LOGIN SCHEMA
// ========================================

export const adminLoginSchema = z.object({

    email: z.string()

        .trim()

        .toLowerCase()

        .email("Invalid email address.")

        .max(255),


    password: z.string()

        .min(1, "Password is required.")

        .max(1024)

}).strict();
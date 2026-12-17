
import "dotenv/config";

import { z } from "zod";


const postgresURL = z.string().refine(
    (value) =>
        value.startsWith("postgresql://") ||
        value.startsWith("postgres://"),

    {
        message: "A valid PostgreSQL URL is required."
    }
);


const environmentSchema = z.object({

    NODE_ENV: z.enum([
        "development",
        "production",
        "test"
    ]).default("development"),

    PORT: z.coerce.number()
        .int()
        .min(1)
        .max(65535)
        .default(4000),

    CLIENT_URL: z.url()
        .default("http://localhost:5173"),

    ADMIN_URL: z.url()
        .default("http://localhost:5174"),

    DATABASE_URL: postgresURL,

    DIRECT_URL: postgresURL.optional()
});


const result = environmentSchema.safeParse(
    process.env
);


if (!result.success) {

    console.error(
        "\nInvalid backend configuration:\n"
    );

    result.error.issues.forEach((issue) => {

        console.error(
            `${issue.path.join(".")}: ${issue.message}`
        );

    });

    process.exit(1);

}


export const env = Object.freeze(
    result.data
);

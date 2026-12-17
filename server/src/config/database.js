
import { Pool } from "pg";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@prisma/client";

import { env } from "./env.js";


// ==========================================
// CENTRAL POSTGRESQL CONNECTION POOL
// ==========================================

export const pool = new Pool({

    connectionString: env.DATABASE_URL,

    max: 5,
    connectionTimeoutMillis: 20000,
    idleTimeoutMillis: 30000,
    statement_timeout: 30000,
    query_timeout: 45000,
    keepAlive: true

});


// ==========================================
// CONNECTION ERROR HANDLING
// ==========================================

pool.on("error", (error) => {

    console.error(

        "Unexpected database pool error:",

        error.code || error.name

    );

});


// ==========================================
// PRISMA DRIVER ADAPTER
// ==========================================

const adapter = new PrismaPg(pool);


// ==========================================
// CENTRAL PRISMA CLIENT
// ==========================================

export const prisma = new PrismaClient({

    adapter,

    log:

        env.NODE_ENV === "development"

            ? ["warn", "error"]

            : ["error"],

    transactionOptions: {

        maxWait: 5000,

        timeout: 10000

    }

});


// ==========================================
// DATABASE STARTUP
// ==========================================

export async function connectDatabase() {

    try {

        await prisma.$connect();


        const result = await prisma.$queryRaw`

            SELECT current_user AS role

        `;


        const databaseRole = result[0]?.role;
        console.log("Actual database role:", databaseRole);


        if (databaseRole !== "spi_runtime") {

            throw new Error(
                "Unexpected database runtime role."
            );

        }


        await prisma.category.count();


        console.log(
            "Database connected successfully."
        );

        console.log(
            "Prisma Client initialized."
        );

        console.log(
            `Database role: ${databaseRole}`
        );

    } catch (error) {

        console.error(

            "Database initialization failed:",

            error.code || error.message

        );

        throw error;

    }

}


// ==========================================
// DATABASE HEALTH CHECK
// ==========================================

export async function checkDatabaseHealth() {

    const startedAt = Date.now();


    try {

        await prisma.$queryRaw`

            SELECT 1

        `;


        await prisma.category.count();


        return {

            status: "connected",

            responseTime:

                Date.now() - startedAt

        };

    } catch {

        return {

            status: "disconnected",

            responseTime: null

        };

    }

}


// ==========================================
// GRACEFUL DATABASE SHUTDOWN
// ==========================================

export async function disconnectDatabase() {

    try {

        await prisma.$disconnect();

    } finally {

        if (!pool.ending && !pool.ended) {

            await pool.end();

        }

    }


    console.log(
        "Database connection closed."
    );

}

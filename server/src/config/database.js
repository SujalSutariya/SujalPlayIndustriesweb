
import { Pool } from "pg";

import { env } from "./env.js";


export const pool = new Pool({

    connectionString: env.DATABASE_URL,

    // Prevent excessive database connections.
    max: 5,

    // Maximum time to wait for a connection.
    connectionTimeoutMillis: 10000,

    // Close unused connections.
    idleTimeoutMillis: 30000,

    // Limit database query duration.
    statement_timeout: 10000,

    query_timeout: 12000,

    keepAlive: true

});


pool.on("error", (error) => {

    console.error(
        "Unexpected database pool error:",
        error.code || error.name
    );

});


export async function connectDatabase() {

    try {

        await pool.query("SELECT 1");

        console.log(
            "Database connected successfully."
        );

    } catch (error) {

        console.error(
            "Database connection failed:",
            error.code || error.name
        );

        throw error;

    }

}


export async function checkDatabaseHealth() {

    const startedAt = Date.now();

    try {

        await pool.query("SELECT 1");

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


export async function disconnectDatabase() {

    await pool.end();

    console.log(
        "Database connection closed."
    );

}


import { env } from "../../src/config/env.js";


// ==========================================
// APPROVED DEVELOPMENT DATABASE
// ==========================================

const approvedDatabase = Object.freeze({

    username:
        "spi_runtime.ilsltwhhbxmrrelxemsb",

    hostname:
        "aws-0-eu-central-1.pooler.supabase.com",

    port: "5432",

    database: "/postgres"

});


// ==========================================
// VERIFY SEED ENVIRONMENT
// ==========================================

export function verifySeedEnvironment() {

    if (env.NODE_ENV !== "development") {

        throw new Error(
            "Database initialization is restricted to development."
        );

    }

    let url;

    try {

        url = new URL(env.DATABASE_URL);

    } catch {

        throw new Error(
            "Invalid database connection configuration."
        );

    }

    const validConnection =

        ["postgresql:", "postgres:"].includes(url.protocol) &&

        decodeURIComponent(url.username)
            === approvedDatabase.username &&

        url.hostname
            === approvedDatabase.hostname &&

        url.port
            === approvedDatabase.port &&

        url.pathname
            === approvedDatabase.database &&

        Boolean(url.password);


    if (!validConnection) {

        throw new Error(
            "Database initialization blocked: unapproved database connection."
        );

    }

}

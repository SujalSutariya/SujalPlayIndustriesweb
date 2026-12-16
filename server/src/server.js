
import app from "./app.js";

import { env } from "./config/env.js";

import {

    connectDatabase,

    disconnectDatabase

} from "./config/database.js";


let server;

let shuttingDown = false;


/* =========================================
   START SERVER
========================================= */

async function startServer() {

    try {

        console.log(
            "\nStarting Sujal Play Industries API...\n"
        );


        await connectDatabase();


        server = app.listen(
            env.PORT,
            () => {

                console.log(
                    "--------------------------------------"
                );

                console.log(
                    "SPI Backend is running."
                );

                console.log(
                    `Environment: ${env.NODE_ENV}`
                );

                console.log(
                    `Server: http://localhost:${env.PORT}`
                );

                console.log(
                    `Health: http://localhost:${env.PORT}/api/health`
                );

                console.log(
                    "--------------------------------------"
                );

            }
        );


        server.on("error", async (error) => {

            console.error(
                "Server error:",
                error.code || error.name
            );

            await shutdown(1);

        });


    } catch {

        console.error(
            "Unable to start the backend. Check your configuration and database connection."
        );

        await disconnectDatabase().catch(() => {});

        process.exit(1);

    }

}


/* =========================================
   GRACEFUL SHUTDOWN
========================================= */

async function shutdown(exitCode = 0) {

    if (shuttingDown) return;

    shuttingDown = true;


    console.log(
        "\nStopping SPI Backend..."
    );


    const forceExit = setTimeout(() => {

        process.exit(1);

    }, 10000);

    forceExit.unref();


    try {

        if (server?.listening) {

            await new Promise(
                (resolve, reject) => {

                    server.close((error) => {

                        if (error) reject(error);

                        else resolve();

                    });

                }
            );

        }


        await disconnectDatabase();


        clearTimeout(forceExit);

        console.log(
            "Backend stopped safely."
        );

        process.exit(exitCode);


    } catch {

        clearTimeout(forceExit);

        process.exit(1);

    }

}


process.on("SIGINT", () => {

    shutdown(0);

});


process.on("SIGTERM", () => {

    shutdown(0);

});


startServer();

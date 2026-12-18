import express from "express";
import assert from "node:assert/strict";

import {
    createApiRateLimiter,
    handleBodyParserError
} from "../src/middleware/apiSecurity.js";


const app = express();

app.disable("x-powered-by");

app.set("trust proxy", false);


// TEST RATE LIMITER

app.use(
    "/api",
    createApiRateLimiter({
        windowMs: 60 * 1000,
        limit: 5
    })
);


// BODY PARSERS

app.use(
    express.json({
        limit: "1mb"
    })
);

app.use(
    express.urlencoded({
        extended: true,
        limit: "1mb",
        parameterLimit: 100
    })
);

app.use(handleBodyParserError);


// TEST ROUTES

app.get("/api/test", (req, res) => {

    res.json({
        success: true
    });

});

app.post("/api/test", (req, res) => {

    res.json({
        success: true
    });

});

app.get("/health", (req, res) => {

    res.json({
        success: true
    });

});


let passed = 0;


async function runTest(name, test) {

    await test();

    passed++;

    console.log(`PASS: ${name}`);

}


const server = app.listen(0, "127.0.0.1");


try {

    await new Promise((resolve, reject) => {

        server.once("listening", resolve);
        server.once("error", reject);

    });

    const port = server.address().port;

    const baseURL = `http://127.0.0.1:${port}`;


    console.log("\n========== API SECURITY TESTS ==========\n");


    await runTest("Normal API request", async () => {

        const response = await fetch(
            `${baseURL}/api/test`
        );

        assert.equal(response.status, 200);

        const data = await response.json();

        assert.equal(data.success, true);

    });


    await runTest("X-Powered-By header disabled", async () => {

        const response = await fetch(
            `${baseURL}/api/test`
        );

        assert.equal(
            response.headers.get("x-powered-by"),
            null
        );

    });


    await runTest("Invalid JSON rejected", async () => {

        const response = await fetch(
            `${baseURL}/api/test`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: '{"name":'
            }
        );

        assert.equal(response.status, 400);

        const data = await response.json();

        assert.equal(
            data.error.code,
            "INVALID_JSON"
        );

    });


    await runTest("Oversized request rejected", async () => {

        const response = await fetch(
            `${baseURL}/api/test`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    content: "x".repeat(1100000)
                })
            }
        );

        assert.equal(response.status, 413);

        const data = await response.json();

        assert.equal(
            data.error.code,
            "PAYLOAD_TOO_LARGE"
        );

    });


    await runTest("Rate limit headers available", async () => {

        const response = await fetch(
            `${baseURL}/api/test`
        );

        assert.equal(response.status, 200);

        assert.ok(
            response.headers.get("ratelimit")
        );

    });


    await runTest("Excessive requests blocked", async () => {

        const response = await fetch(
            `${baseURL}/api/test`
        );

        assert.equal(response.status, 429);

        const data = await response.json();

        assert.equal(
            data.error.code,
            "API_RATE_LIMIT_EXCEEDED"
        );

        assert.ok(
            response.headers.get("retry-after")
        );

    });


    await runTest("Health endpoint remains accessible", async () => {

        const response = await fetch(
            `${baseURL}/health`
        );

        assert.equal(response.status, 200);

    });


    console.log("\n========================================");
    console.log(`TOTAL PASSED: ${passed}`);
    console.log("ALL API SECURITY TESTS PASSED");
    console.log("========================================\n");

} catch (error) {

    console.error("\nAPI SECURITY TEST FAILED");

    console.error(error.message);

    process.exitCode = 1;

} finally {

    await new Promise((resolve) => {

        server.close(resolve);

    });

}
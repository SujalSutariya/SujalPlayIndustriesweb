import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const BASE_URL = (
    process.env.TEST_API_URL ||
    "http://localhost:4000"
).replace(/\/+$/, "");

const CLIENT_ORIGIN = new URL(
    process.env.TEST_CLIENT_ORIGIN ||
    "http://localhost:5173"
).origin;

const API_PREFIX = "/api/v1/public";

const ENQUIRY_PATH = `${API_PREFIX}/enquiries`;



// Use your existing working endpoint paths here.

const PUBLIC_ENDPOINTS = [

    {
        name: "Company information",
        path: `${API_PREFIX}/company`
    },

    {
        name: "Product categories",
        path: `${API_PREFIX}/categories`
    },

    {
        name: "Products",
        path: `${API_PREFIX}/products`
    },

    {
        name: "Homepage content",
        path: `${API_PREFIX}/homepage`
    },

    {
        name: "Clientele",
        path: `${API_PREFIX}/clients`
    },

    {
        name: "Industries",
        path: `${API_PREFIX}/industries`
    },

    {
        name: "Testimonials",
        path: `${API_PREFIX}/testimonials`
    },

    {
        name: "Projects",
        path: `${API_PREFIX}/projects`
    }


];


// ========================================
// TEST UTILITIES
// ========================================

let passed = 0;
let failed = 0;


async function request(path, options = {}) {

    const response = await fetch(
        `${BASE_URL}${path}`,
        {
            ...options,
            redirect: "manual",
            signal: AbortSignal.timeout(15000)
        }
    );

    return response;

}


async function readJSON(response) {

    const contentType =
        response.headers.get("content-type") || "";

    assert.ok(
        contentType.includes("application/json"),
        "Expected JSON response"
    );

    return response.json();

}


async function runTest(name, callback) {

    try {

        await callback();

        passed++;

        console.log(`PASS: ${name}`);

    } catch (error) {

        failed++;

        console.error(`FAIL: ${name}`);

        console.error(`      ${error.message}`);

    }

}


// ========================================
// RUN TESTS
// ========================================

async function main() {

    console.log("\n========================================");
    console.log("SUJAL PLAY INDUSTRIES");
    console.log("PUBLIC API INTEGRATION TESTS");
    console.log("========================================");

    console.log(`API URL: ${BASE_URL}\n`);

    console.log(`CLIENT ORIGIN: ${CLIENT_ORIGIN}`);


    // 1. HEALTH CHECK

    await runTest("Backend health check", async () => {

        const response = await request("/api/health");

        assert.equal(response.status, 200);

        await readJSON(response);

    });


    // 2. PUBLIC ENDPOINTS

    for (const endpoint of PUBLIC_ENDPOINTS) {

        await runTest(endpoint.name, async () => {

            const response = await request(endpoint.path);

            assert.equal(
                response.status,
                200,
                `${endpoint.path} returned HTTP ${response.status}`
            );

            const data = await readJSON(response);

            assert.ok(
                data !== null &&
                typeof data === "object"
            );

            assert.notEqual(data.success, false);

        });

    }


    const samplePath = PUBLIC_ENDPOINTS[0].path;


    // 3. SECURITY HEADERS

    await runTest("Backend security headers", async () => {

        const response = await request(samplePath);

        assert.equal(response.status, 200);

        assert.equal(
            response.headers.get("x-powered-by"),
            null
        );

        assert.equal(
            response.headers.get("x-content-type-options"),
            "nosniff"
        );

        assert.ok(
            response.headers.get("ratelimit")
        );

    });


    // 4. APPROVED WEBSITE ORIGIN

    await runTest("Approved CORS origin", async () => {

        const response = await request(samplePath, {

            headers: {
                Origin: CLIENT_ORIGIN
            }

        });

        assert.equal(response.status, 200);

        assert.equal(
            response.headers.get(
                "access-control-allow-origin"
            ),
            CLIENT_ORIGIN
        );

    });


    // 5. UNKNOWN WEBSITE ORIGIN

    await runTest("Unapproved CORS origin", async () => {

        const response = await request(samplePath, {

            headers: {
                Origin: "https://unapproved.example"
            }

        });

        const allowedOrigin =
            response.headers.get(
                "access-control-allow-origin"
            );

        assert.equal(allowedOrigin, null);

        assert.ok(
            response.status < 500,
            "CORS rejection returned a server error"
        );

    });


    // 6. CORS PREFLIGHT

    await runTest("Enquiry CORS preflight", async () => {

        const response = await request(ENQUIRY_PATH, {

            method: "OPTIONS",

            headers: {

                Origin: CLIENT_ORIGIN,

                "Access-Control-Request-Method": "POST",

                "Access-Control-Request-Headers":
                    "content-type"

            }

        });

        assert.ok(
            [200, 204].includes(response.status)
        );

        assert.equal(
            response.headers.get(
                "access-control-allow-origin"
            ),
            CLIENT_ORIGIN
        );

        const methods =
            response.headers.get(
                "access-control-allow-methods"
            ) || "";

        assert.ok(
            methods.split(",")
                .map(method => method.trim())
                .includes("POST")
        );

    });


    // 7. INVALID JSON

    // 7. INVALID JSON

    await runTest("Invalid JSON rejected", async () => {

        const response = await request(ENQUIRY_PATH, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: '{"name":'

        });

        assert.equal(response.status, 400);

        const data = await readJSON(response);

        assert.equal(data.success, false);

        assert.equal(data.code, "BAD_REQUEST");

        assert.equal(data.message, "Invalid JSON request.");

        assert.ok(data.requestId);

    });


    // 8. INVALID ENQUIRY

    await runTest("Invalid enquiry rejected", async () => {

        const response = await request(ENQUIRY_PATH, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({})

        });

        assert.ok(
            [400, 422].includes(response.status),
            `Unexpected status: ${response.status}`
        );

        await readJSON(response);

    });


    // 9. ENQUIRY PRIVACY

    await runTest("Public enquiry access denied", async () => {

        const response = await request(ENQUIRY_PATH);

        assert.ok(
            [401, 403, 404, 405].includes(
                response.status
            ),
            `Unexpected status: ${response.status}`
        );

    });


    // 10. UNKNOWN ROUTE

    await runTest("Unknown route returns 404", async () => {

        const response = await request(
            `/api/v1/non-existent-${randomUUID()}`
        );

        assert.equal(response.status, 404);

        await readJSON(response);

    });


    // FINAL RESULTS

    console.log("\n========================================");

    console.log(`PASSED: ${passed}`);

    console.log(`FAILED: ${failed}`);

    console.log(`TOTAL:  ${passed + failed}`);

    console.log("========================================");


    if (failed > 0) {

        console.log(
            "\nSome integration tests failed."
        );

        process.exitCode = 1;

    } else {

        console.log(
            "\nALL PUBLIC API TESTS PASSED"
        );

    }

}


main().catch((error) => {

    console.error(error.message);

    process.exitCode = 1;

});
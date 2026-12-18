import assert from "node:assert/strict";


const BASE_URL =
    "http://localhost:4000";

const ADMIN_ORIGIN =
    "http://localhost:5174";

const LOGIN_URL =
    `${BASE_URL}/api/v1/admin/auth/login`;


let passed = 0;

let failed = 0;


async function runTest(name, callback) {

    try {

        await callback();

        passed++;

        console.log(`PASS: ${name}`);

    } catch (error) {

        failed++;

        console.error(`FAIL: ${name}`);

        console.error(error.message);

    }

}


async function login(body, origin = ADMIN_ORIGIN) {

    return fetch(LOGIN_URL, {

        method: "POST",

        headers: {

            "Content-Type": "application/json",

            Origin: origin

        },

        body: JSON.stringify(body),

        signal: AbortSignal.timeout(20000)

    });

}


async function main() {

    console.log("\n========================================");

    console.log("SPI ADMIN LOGIN API TESTS");

    console.log("========================================\n");


    await runTest("Empty login data rejected", async () => {

        const response = await login({});

        assert.equal(response.status, 400);

        const data = await response.json();

        assert.equal(
            data.success,
            false
        );

        assert.equal(
            data.code,
            "VALIDATION_ERROR"
        );

    });


    await runTest("Invalid email rejected", async () => {

        const response = await login({

            email: "invalid-email",

            password: "TestPassword"

        });

        assert.equal(response.status, 400);

    });


    await runTest("Public website origin rejected", async () => {

        const response = await login(

            {},

            "http://localhost:5173"

        );

        assert.equal(response.status, 403);

    });


    await runTest("Unapproved origin rejected", async () => {

        const response = await login(

            {},

            "https://unapproved.example"

        );

        assert.equal(response.status, 403);

    });


    await runTest("Unknown admin account rejected", async () => {

        const response = await login({

            email: "nonexistent-test-account@example.com",

            password: "Test-Only-Password-123"

        });

        assert.equal(response.status, 401);

        const data = await response.json();

        assert.equal(
            data.success,
            false
        );

        assert.ok(
            !response.headers.get("set-cookie")
        );

    });


    console.log("\n========================================");

    console.log(`PASSED: ${passed}`);

    console.log(`FAILED: ${failed}`);

    console.log(`TOTAL: ${passed + failed}`);

    console.log("========================================\n");


    if (failed > 0) {

        process.exitCode = 1;

    } else {

        console.log(
            "ALL ADMIN LOGIN SECURITY TESTS PASSED"
        );

    }

}


main().catch(error => {

    console.error(error.message);

    process.exitCode = 1;

});
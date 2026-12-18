import assert from "node:assert/strict";


// ========================================
// CONFIGURATION
// ========================================

const BASE_URL =
    "http://localhost:4000/api/v1/admin/auth";

const ADMIN_ORIGIN =
    "http://localhost:5174";

const email = process.argv[2]?.trim();

const password =
    process.env.SPI_TEST_ADMIN_PASSWORD;

delete process.env.SPI_TEST_ADMIN_PASSWORD;


const cookies = new Map();

let passed = 0;


// ========================================
// COOKIE MANAGEMENT
// ========================================

function saveCookies(response) {

    const headers =
        response.headers.getSetCookie();

    for (const header of headers) {

        const pair = header.split(";")[0];

        const index = pair.indexOf("=");

        const name = pair.slice(0, index);

        const value = pair.slice(index + 1);

        if (

            !value ||

            /;\s*Max-Age=0(?:;|$)/i.test(header)

        ) {

            cookies.delete(name);

        } else {

            cookies.set(name, value);

        }

    }

}


// ========================================
// API REQUEST
// ========================================

async function request(

    path,

    body = {},

    useCookies = true,

    method = "POST",

    origin = ADMIN_ORIGIN

) {

    const headers = {

        Origin: origin,

        "Content-Type": "application/json"

    };


    if (useCookies && cookies.size > 0) {

        headers.Cookie = Array.from(
            cookies.entries()
        )

            .map(
                ([name, value]) =>
                    `${name}=${value}`
            )

            .join("; ");

    }


    const response = await fetch(

        `${BASE_URL}${path}`,

        {

            method,

            headers,

            ...(method !== "GET"

                ? {
                    body: JSON.stringify(body)
                }

                : {}

            ),

            signal: AbortSignal.timeout(20000)

        }

    );


    if (useCookies) {

        saveCookies(response);

    }


    return response;

}


// ========================================
// TEST HELPER
// ========================================

async function runTest(name, callback) {

    try {

        await callback();

        passed++;

        console.log(`PASS: ${name}`);

    } catch (error) {

        console.error(`FAIL: ${name}`);

        throw error;

    }

}


// ========================================
// MAIN TEST FUNCTION
// ========================================

async function main() {

    if (!email || !password) {

        throw new Error(
            "Admin email and password are required."
        );

    }


    console.log("\n========================================");

    console.log("SPI ADMIN SESSION TESTS");

    console.log("========================================\n");


    try {

        // TEST 1
        // MISSING REFRESH TOKEN

        await runTest(
            "Missing refresh token rejected",
            async () => {

                const response = await request(

                    "/refresh",

                    {},

                    false

                );

                assert.equal(
                    response.status,
                    401
                );

            }
        );


        // TEST 2
        // UNAUTHENTICATED PROFILE ACCESS

        await runTest(
            "Unauthenticated profile access rejected",
            async () => {

                const response = await request(

                    "/me",

                    {},

                    false,

                    "GET"

                );

                assert.equal(
                    response.status,
                    401
                );

            }
        );


        // TEST 3
        // INVALID ACCESS TOKEN

        await runTest(
            "Invalid access token rejected",
            async () => {

                cookies.set(

                    "spi_admin_access",

                    "invalid-test-token"

                );


                try {

                    const response = await request(

                        "/me",

                        {},

                        true,

                        "GET"

                    );


                    assert.equal(
                        response.status,
                        401
                    );


                } finally {

                    cookies.delete(
                        "spi_admin_access"
                    );

                }

            }
        );


        // TEST 4
        // SUCCESSFUL ADMIN LOGIN

        await runTest(
            "Successful Super Admin login",
            async () => {

                const response = await request(

                    "/login",

                    {
                        email,
                        password
                    }

                );


                assert.equal(
                    response.status,
                    200
                );


                const data =
                    await response.json();


                assert.equal(
                    data.success,
                    true
                );


                assert.equal(
                    data.data.admin.role,
                    "SUPER_ADMIN"
                );


                assert.equal(
                    data.data.admin.status,
                    "ACTIVE"
                );

            }
        );


        // TEST 5
        // AUTHENTICATION COOKIES

        await runTest(
            "Authentication cookies received",
            async () => {

                assert.ok(
                    cookies.has("spi_admin_access")
                );

                assert.ok(
                    cookies.has("spi_admin_refresh")
                );

            }
        );


        // TEST 6
        // AUTHENTICATED ADMIN PROFILE

        await runTest(
            "Authenticated admin profile retrieved",
            async () => {

                const response = await request(

                    "/me",

                    {},

                    true,

                    "GET"

                );


                assert.equal(
                    response.status,
                    200
                );


                const data =
                    await response.json();


                assert.equal(
                    data.success,
                    true
                );


                assert.equal(
                    data.data.admin.role,
                    "SUPER_ADMIN"
                );


                assert.equal(
                    data.data.admin.status,
                    "ACTIVE"
                );


                assert.equal(

                    data.data.admin.email.toLowerCase(),

                    email.toLowerCase()

                );


                assert.ok(

                    response.headers

                        .get("cache-control")

                        ?.includes("no-store")

                );

            }
        );


        // TEST 7
        // BLOCK PUBLIC WEBSITE ORIGIN

        await runTest(
            "Public website cannot access admin profile",
            async () => {

                const response = await request(

                    "/me",

                    {},

                    true,

                    "GET",

                    "http://localhost:5173"

                );


                assert.equal(
                    response.status,
                    403
                );

            }
        );


        // TEST 8
        // REFRESH ADMIN SESSION

        await runTest(
            "Admin session refreshed successfully",
            async () => {

                const response = await request(

                    "/refresh",

                    {}

                );


                assert.equal(
                    response.status,
                    200
                );


                const data =
                    await response.json();


                assert.equal(
                    data.success,
                    true
                );


                assert.equal(
                    data.data.admin.role,
                    "SUPER_ADMIN"
                );


                const headers =
                    response.headers.getSetCookie();


                assert.ok(

                    headers.some(header =>

                        header.startsWith(
                            "spi_admin_access="
                        ) &&

                        /;\s*HttpOnly(?:;|$)/i.test(header)

                    )

                );


                assert.ok(

                    headers.some(header =>

                        header.startsWith(
                            "spi_admin_refresh="
                        ) &&

                        /;\s*HttpOnly(?:;|$)/i.test(header)

                    )

                );

            }
        );


        // TEST 9
        // LOGOUT ADMIN FIRST

        const previousAccessToken =
            cookies.get("spi_admin_access");


        assert.ok(

            previousAccessToken,

            "Access token missing before logout."

        );
        
        await runTest(
            "Admin logout successful",
            async () => {

                const response = await request(

                    "/logout",

                    {}

                );


                assert.equal(
                    response.status,
                    200
                );


                const data =
                    await response.json();


                assert.equal(
                    data.success,
                    true
                );


                assert.equal(

                    data.data.remoteRevocationConfirmed,

                    true

                );

            }
        );

        // Preserve the access token for revocation testing.
        // Never print or save this token.

        


        // TEST 10
        // CHECK REMOVED COOKIES

        await runTest(
            "Authentication cookies cleared",
            async () => {

                assert.equal(

                    cookies.has("spi_admin_access"),

                    false

                );


                assert.equal(

                    cookies.has("spi_admin_refresh"),

                    false

                );

            }
        );


        // TEST 11
        // REFRESH AFTER LOGOUT

        await runTest(
            "Refresh after logout rejected",
            async () => {

                const response = await request(

                    "/refresh",

                    {}

                );


                assert.equal(
                    response.status,
                    401
                );

            }
        );


        // TEST 12
        // PROFILE ACCESS AFTER LOGOUT

        await runTest(
            "Profile access after logout rejected",
            async () => {

                const response = await request(

                    "/me",

                    {},

                    true,

                    "GET"

                );


                assert.equal(
                    response.status,
                    401
                );

            }
        );

        // TEST 13
        // REJECT PREVIOUSLY ISSUED TOKEN AFTER LOGOUT

        await runTest(

            "Revoked access token rejected",

            async () => {

                cookies.set(

                    "spi_admin_access",

                    previousAccessToken

                );


                try {

                    const response = await request(

                        "/me",

                        {},

                        true,

                        "GET"

                    );


                    assert.equal(

                        response.status,

                        401

                    );


                } finally {

                    cookies.delete(
                        "spi_admin_access"
                    );

                }

            }

        );


        // FINAL RESULTS

        console.log("\n========================================");

        console.log(`PASSED: ${passed}`);

        console.log("FAILED: 0");

        console.log("TOTAL: 13");

        console.log("========================================\n");


        console.log(
            "ALL ADMIN SESSION TESTS PASSED"
        );


    } finally {

        // Cleanup if a test fails before logout.

        if (cookies.has("spi_admin_refresh")) {

            try {

                const response = await request(

                    "/logout",

                    {}

                );

                if (!response.ok) {

                    console.warn(
                        "Test session cleanup could not be confirmed."
                    );

                }


            } catch {

                console.warn(
                    "Test session cleanup could not be confirmed."
                );

            }

        }


        cookies.clear();

    }

}


main().catch(error => {

    console.error("\nADMIN SESSION TEST FAILED");

    console.error(error.message);

    console.error(

        `Tests passed before failure: ${passed}`

    );

    process.exitCode = 1;

});
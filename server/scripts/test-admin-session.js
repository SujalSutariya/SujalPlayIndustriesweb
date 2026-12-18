import assert from "node:assert/strict";


// ========================================
// TEST CONFIGURATION
// ========================================

const BASE_URL =

    "http://localhost:4000/api/v1/admin/auth";


const ADMIN_ORIGIN =

    "http://localhost:5174";


const email =

    process.argv[2]?.trim();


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

        const pair =
            header.split(";")[0];

        const index =
            pair.indexOf("=");

        const name =
            pair.slice(0, index);

        const value =
            pair.slice(index + 1);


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
    body,
    useCookies = true
) {

    const headers = {

        Origin: ADMIN_ORIGIN,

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

            method: "POST",

            headers,

            body: JSON.stringify(body),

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

async function runTest(
    name,
    callback
) {

    await callback();

    passed++;

    console.log(`PASS: ${name}`);

}


// ========================================
// RUN INTEGRATION TESTS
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

        // TEST 1: REJECT MISSING SESSION.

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


        // TEST 2: SUCCESSFUL ADMIN LOGIN.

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


        // TEST 3: AUTHENTICATION COOKIES.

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


        // TEST 4: REFRESH AUTHENTICATION SESSION.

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

                    ),

                    "HTTP-only access cookie missing."

                );


                assert.ok(

                    headers.some(header =>

                        header.startsWith(
                            "spi_admin_refresh="
                        ) &&

                        /;\s*HttpOnly(?:;|$)/i.test(header)

                    ),

                    "HTTP-only refresh cookie missing."

                );

            }
        );


        // TEST 5: SUCCESSFUL LOGOUT.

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


        // TEST 6: VERIFY COOKIE REMOVAL.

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


        // TEST 7: REFRESH AFTER LOGOUT.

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


        console.log("\n========================================");

        console.log(`PASSED: ${passed}`);

        console.log("FAILED: 0");

        console.log("========================================");

        console.log(
            "ALL ADMIN SESSION TESTS PASSED"
        );


    } finally {

        // Attempt to revoke a test session if a test fails.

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

    console.error(`Tests passed before failure: ${passed}`);

    process.exitCode = 1;

});
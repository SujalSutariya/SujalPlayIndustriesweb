import assert from "node:assert/strict";

import { prisma } from "../src/config/database.js";

import { env } from "../src/config/env.js";

import {

    createSupabaseAuthClient

} from "../src/config/supabaseAuth.js";


import {

    PERMISSIONS,

    getRolePermissions

} from "../src/config/adminPermissions.js";


// ========================================
// CONFIGURATION
// ========================================

const BASE_URL =
    "http://localhost:4000/api/v1/admin";

const ADMIN_ORIGIN =
    "http://localhost:5174";


const role = process.argv[2]?.trim();

const email =
    process.argv[3]?.trim().toLowerCase();

const password =
    process.env.SPI_TEST_ADMIN_PASSWORD;


delete process.env.SPI_TEST_ADMIN_PASSWORD;


const TEST_NAMES = Object.freeze({

    CONTENT_MANAGER: "SPI TEST Content Manager",

    SALES_MANAGER: "SPI TEST Sales Manager"

});


const cookies = new Map();

let testAdminId = null;

let passed = 0;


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
// HANDLE RESPONSE COOKIES
// ========================================

function saveCookies(response) {

    for (const header of response.headers.getSetCookie()) {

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
// ADMIN API REQUEST
// ========================================

async function request(

    path,

    method = "GET",

    body = {}

) {

    const headers = {

        Origin: ADMIN_ORIGIN,

        "Content-Type": "application/json"

    };


    if (cookies.size > 0) {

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

            signal: AbortSignal.timeout(25000)

        }

    );


    saveCookies(response);


    return response;

}


// ========================================
// PREPARE TEMPORARY ADMIN PROFILE
// ========================================

async function prepareTestAdmin() {

    // Never modify the real Super Admin account.

    if (role === "SUPER_ADMIN") {

        return;

    }


    const supabase =
        createSupabaseAuthClient();


    try {

        const { data, error } =

            await supabase.auth.signInWithPassword({

                email,

                password

            });


        if (

            error ||

            !data?.user ||

            !data?.session ||

            !data.user.email_confirmed_at ||

            data.user.email?.toLowerCase() !== email

        ) {

            throw new Error(
                "Test authentication account verification failed."
            );

        }


        const testName = TEST_NAMES[role];


        const existing =
            await prisma.adminUser.findFirst({

                where: {

                    OR: [

                        {
                            authUserId: data.user.id
                        },

                        {
                            email: {

                                equals: email,

                                mode: "insensitive"

                            }
                        }

                    ]

                }

            });


        if (existing) {

            // Only reuse dedicated test profiles.

            if (

                existing.name !== testName ||

                existing.role !== role ||

                existing.authUserId !== data.user.id ||

                existing.email.toLowerCase() !== email

            ) {

                throw new Error(
                    "Existing non-test admin account detected. No changes were made."
                );

            }


            testAdminId = existing.id;


            await setTestAdminStatus("ACTIVE");

        } else {

            const created =
                await prisma.adminUser.create({

                    data: {

                        authUserId: data.user.id,

                        name: testName,

                        email,

                        role,

                        status: "ACTIVE"

                    },

                    select: {

                        id: true

                    }

                });


            testAdminId = created.id;

        }


        console.log(
            "READY: Temporary test admin profile"
        );


    } finally {

        await supabase.auth.signOut({

            scope: "local"

        });

    }

}


// ========================================
// CHANGE ONLY THE TEST ADMIN STATUS
// ========================================

async function setTestAdminStatus(status) {

    if (!testAdminId || role === "SUPER_ADMIN") {

        throw new Error(
            "Cannot modify a non-test administrator."
        );

    }


    const result =

        await prisma.adminUser.updateMany({

            where: {

                id: testAdminId,

                name: TEST_NAMES[role],

                role

            },


            data: {

                status

            }

        });


    assert.equal(

        result.count,

        1,

        "Expected exactly one test administrator."

    );

}


// ========================================
// RUN AUTHENTICATION TESTS
// ========================================

async function main() {

    if (env.NODE_ENV !== "development") {

        throw new Error(
            "Role integration tests are development-only."
        );

    }


    if (

        !["SUPER_ADMIN", "CONTENT_MANAGER", "SALES_MANAGER"]
            .includes(role)

    ) {

        throw new Error(
            "Invalid administrator role."
        );

    }


    if (!email || !password) {

        throw new Error(
            "Admin email and password are required."
        );

    }


    console.log("\n========================================");

    console.log("SPI ROLE INTEGRATION TESTS");

    console.log(`ROLE: ${role}`);

    console.log("========================================\n");


    try {

        await prepareTestAdmin();


        // TEST 1 — LOGIN.

        await runTest(
            "Administrator login successful",
            async () => {

                const response = await request(

                    "/auth/login",

                    "POST",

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

                    data.data.admin.role,

                    role

                );


                assert.equal(

                    data.data.admin.status,

                    "ACTIVE"

                );

            }
        );


        // TEST 2 — ADMIN PROFILE.

        await runTest(
            "Authenticated admin profile verified",
            async () => {

                const response = await request(
                    "/auth/me"
                );


                assert.equal(
                    response.status,
                    200
                );


                const data =
                    await response.json();


                assert.equal(

                    data.data.admin.role,

                    role

                );


                assert.equal(

                    data.data.admin.email.toLowerCase(),

                    email

                );

            }
        );


        // TEST 3 — PERMISSION API.

        await runTest(
            "Assigned permissions verified",
            async () => {

                const response = await request(
                    "/permissions"
                );


                assert.equal(
                    response.status,
                    200
                );


                const data =
                    await response.json();


                assert.equal(

                    data.data.role,

                    role

                );


                const permissions =
                    data.data.permissions;


                assert.deepEqual(

                    [...permissions].sort(),

                    getRolePermissions(role).sort()

                );


                if (role === "CONTENT_MANAGER") {

                    assert.ok(

                        permissions.includes(

                            PERMISSIONS.PRODUCTS_MANAGE

                        )

                    );


                    assert.ok(

                        !permissions.includes(

                            PERMISSIONS.ENQUIRIES_MANAGE

                        )

                    );

                }


                if (role === "SALES_MANAGER") {

                    assert.ok(

                        permissions.includes(

                            PERMISSIONS.ENQUIRIES_MANAGE

                        )

                    );


                    assert.ok(

                        !permissions.includes(

                            PERMISSIONS.PRODUCTS_MANAGE

                        )

                    );

                }

            }
        );


        // TEST 4 — AUDIT LOG ACCESS CONTROL.

        await runTest(
            "Audit log authorization verified",
            async () => {

                const response = await request(

                    "/audit-logs?page=1&limit=5"

                );


                if (role === "SUPER_ADMIN") {

                    assert.equal(

                        response.status,

                        200

                    );


                    const data =
                        await response.json();


                    assert.ok(

                        Array.isArray(data.data.records)

                    );

                } else {

                    assert.equal(

                        response.status,

                        403

                    );


                    const data =
                        await response.json();


                    assert.equal(

                        data.code,

                        "PERMISSION_DENIED"

                    );

                }

            }
        );


        // TEST 5 — SESSION REFRESH.

        await runTest(
            "Active session refreshed successfully",
            async () => {

                const response = await request(

                    "/auth/refresh",

                    "POST"

                );


                assert.equal(

                    response.status,

                    200

                );

            }
        );


        // SUPER ADMIN ACCOUNT IS NEVER MODIFIED.

        if (role === "SUPER_ADMIN") {

            await runTest(
                "Super Admin session revoked successfully",
                async () => {

                    const response = await request(

                        "/auth/logout",

                        "POST"

                    );


                    assert.equal(

                        response.status,

                        200

                    );


                    const data =
                        await response.json();


                    assert.equal(

                        data.data.remoteRevocationConfirmed,

                        true

                    );

                }
            );

        }


        // TEST ACCOUNT STATUS VERIFICATION.

        if (role !== "SUPER_ADMIN") {

            // TEST 6 — SUSPEND TEST ADMIN.

            await setTestAdminStatus(
                "SUSPENDED"
            );


            await runTest(
                "Suspended administrator access denied",
                async () => {

                    const response = await request(

                        "/auth/me"

                    );


                    assert.equal(

                        response.status,

                        403

                    );

                }
            );


            // TEST 7 — RESTORE TEST ADMIN.

            await setTestAdminStatus(
                "ACTIVE"
            );


            await runTest(
                "Reactivated administrator access restored",
                async () => {

                    const response = await request(

                        "/auth/me"

                    );


                    assert.equal(

                        response.status,

                        200

                    );

                }
            );


            // TEST 8 — DEACTIVATE TEST ADMIN.

            await setTestAdminStatus(
                "INACTIVE"
            );


            await runTest(
                "Inactive administrator access denied",
                async () => {

                    const response = await request(

                        "/auth/me"

                    );


                    assert.equal(

                        response.status,

                        403

                    );

                }
            );


            // TEST 9 — REJECT SESSION RENEWAL.

            await runTest(
                "Inactive administrator refresh denied",
                async () => {

                    const response = await request(

                        "/auth/refresh",

                        "POST"

                    );


                    assert.equal(

                        response.status,

                        401

                    );


                    assert.equal(

                        cookies.has("spi_admin_access"),

                        false

                    );

                }
            );

        }


        console.log("\n========================================");

        console.log(`PASSED: ${passed}`);

        console.log("FAILED: 0");

        console.log("========================================");

        console.log(
            "ALL ROLE INTEGRATION TESTS PASSED"
        );


    } finally {

        // Revoke any remaining testing session.

        try {

            if (cookies.has("spi_admin_refresh")) {

                const response = await request(

                    "/auth/logout",

                    "POST"

                );


                if (!response.ok) {

                    console.warn(

                        "Testing session cleanup could not be confirmed."

                    );

                }

            }

        } finally {

            cookies.clear();


            // Never change the real Super Admin account.

            if (testAdminId) {

                await setTestAdminStatus(
                    "INACTIVE"
                );


                console.log(

                    "CLEANUP: Temporary test admin deactivated"

                );

            }

        }

    }

}


main()

    .catch(error => {

        console.error("\nROLE INTEGRATION TEST FAILED");

        console.error(error.message);

        process.exitCode = 1;

    })

    .finally(async () => {

        await prisma.$disconnect();

    });
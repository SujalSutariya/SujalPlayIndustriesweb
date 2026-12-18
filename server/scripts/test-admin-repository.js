import assert from "node:assert/strict";

import { randomUUID } from "node:crypto";

import { prisma } from "../src/config/database.js";

import {

    ADMIN_ROLES,

    ADMIN_STATUS,

    findAdminByAuthUserId,

    findActiveAdminByAuthUserId,

    findAdminById

} from "../src/repositories/admin.repository.js";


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


async function main() {

    console.log("\n========================================");

    console.log("SUJAL PLAY INDUSTRIES");

    console.log("ADMIN REPOSITORY TESTS");

    console.log("========================================\n");


    // 1. DATABASE CONNECTION

    await runTest("Database connection", async () => {

        const result = await prisma.$queryRaw`
            SELECT 1 AS connected
        `;

        assert.equal(
            Number(result[0].connected),
            1
        );

    });


    // 2. DATABASE RUNTIME ROLE

    await runTest("Restricted database role", async () => {

        const result = await prisma.$queryRaw`
            SELECT current_user::text AS role
        `;

        assert.equal(
            result[0].role,
            "spi_runtime"
        );

    });


    // 3. ADMIN TABLE READ ACCESS

    await runTest("Admin table read access", async () => {

        const count = await prisma.adminUser.count();

        assert.ok(
            Number.isInteger(count)
        );

    });


    // 4. AUDIT TABLE READ ACCESS

    await runTest("Audit log table read access", async () => {

        const count = await prisma.auditLog.count();

        assert.ok(
            Number.isInteger(count)
        );

    });


    // 5. ADMIN ROLES

    await runTest("Admin roles configuration", async () => {

        assert.deepEqual(

            Object.values(ADMIN_ROLES),

            [
                "SUPER_ADMIN",
                "CONTENT_MANAGER",
                "SALES_MANAGER"
            ]

        );

    });


    // 6. ADMIN STATUS

    await runTest("Admin status configuration", async () => {

        assert.deepEqual(

            Object.values(ADMIN_STATUS),

            [
                "ACTIVE",
                "INACTIVE",
                "SUSPENDED"
            ]

        );

    });


    // 7. UNKNOWN AUTH USER

    await runTest("Unknown auth user rejected", async () => {

        const result =
            await findAdminByAuthUserId(
                randomUUID()
            );

        assert.equal(result, null);

    });


    // 8. UNKNOWN ACTIVE ADMIN

    await runTest("Unknown active admin rejected", async () => {

        const result =
            await findActiveAdminByAuthUserId(
                randomUUID()
            );

        assert.equal(result, null);

    });


    // 9. UNKNOWN INTERNAL ADMIN ID

    await runTest("Unknown admin ID rejected", async () => {

        const result =
            await findAdminById(
                randomUUID()
            );

        assert.equal(result, null);

    });


    // 10. INVALID UUID

    await runTest("Invalid admin UUID rejected", async () => {

        assert.equal(

            await findAdminByAuthUserId(
                "invalid-id"
            ),

            null

        );

        assert.equal(

            await findAdminById(
                "invalid-id"
            ),

            null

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
            "ALL ADMIN REPOSITORY TESTS PASSED"
        );

    }

}


main()

    .catch(error => {

        console.error(error.message);

        process.exitCode = 1;

    })

    .finally(async () => {

        await prisma.$disconnect();

    });
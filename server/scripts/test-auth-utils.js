import assert from "node:assert/strict";

import {
    validatePassword,
    hashPassword,
    verifyPassword
} from "../src/utils/password.js";

import {
    SESSION_CONFIG,
    generateSessionToken,
    hashSessionToken,
    isValidSessionToken,
    getSessionExpiry,
    isSessionExpired
} from "../src/utils/sessionToken.js";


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

    console.log("AUTHENTICATION UTILITY TESTS");

    console.log("========================================\n");


    // Test-only password. Never use for a real account.

    const password = "Testing-SPI-Password-123";

    const storedHash = await hashPassword(password);


    await runTest("Password validation", async () => {

        assert.equal(
            validatePassword(password),
            true
        );

    });


    await runTest("Short password rejected", async () => {

        assert.throws(() => {

            validatePassword("123");

        });

    });


    await runTest("Excessive password length rejected", async () => {

        assert.throws(() => {

            validatePassword("a".repeat(129));

        });

    });


    await runTest("Password hashing", async () => {

        assert.notEqual(
            storedHash,
            password
        );

        assert.ok(
            storedHash.startsWith("scrypt$v1$")
        );

    });


    await runTest("Correct password verified", async () => {

        assert.equal(

            await verifyPassword(
                password,
                storedHash
            ),

            true

        );

    });


    await runTest("Incorrect password rejected", async () => {

        assert.equal(

            await verifyPassword(
                "Wrong-Test-Password",
                storedHash
            ),

            false

        );

    });


    await runTest("Unique password salts", async () => {

        const anotherHash =
            await hashPassword(password);

        assert.notEqual(
            storedHash,
            anotherHash
        );

    });


    await runTest("Invalid password hash rejected", async () => {

        assert.equal(

            await verifyPassword(
                password,
                "invalid-hash"
            ),

            false

        );

    });


    const session = generateSessionToken();


    await runTest("Session token generation", async () => {

        assert.equal(
            session.token.length,
            64
        );

        assert.equal(
            isValidSessionToken(session.token),
            true
        );

    });


    await runTest("Session token hashing", async () => {

        assert.equal(
            session.tokenHash.length,
            64
        );

        assert.notEqual(
            session.token,
            session.tokenHash
        );

        assert.equal(

            hashSessionToken(session.token),

            session.tokenHash

        );

    });


    await runTest("Unique session tokens", async () => {

        const anotherSession =
            generateSessionToken();

        assert.notEqual(
            session.token,
            anotherSession.token
        );

    });


    await runTest("Invalid token rejected", async () => {

        assert.equal(
            isValidSessionToken("invalid"),
            false
        );

        assert.throws(() => {

            hashSessionToken("invalid");

        });

    });


    await runTest("Session expiration calculation", async () => {

        const now = new Date();

        const expiry = getSessionExpiry(now);

        const expectedDuration =

            SESSION_CONFIG.durationHours *

            60 *

            60 *

            1000;

        assert.equal(

            expiry.getTime() - now.getTime(),

            expectedDuration

        );

        assert.equal(
            isSessionExpired(expiry, now),
            false
        );

    });


    await runTest("Expired session rejected", async () => {

        const now = new Date();

        const expired = new Date(
            now.getTime() - 1000
        );

        assert.equal(
            isSessionExpired(expired, now),
            true
        );

        assert.equal(
            isSessionExpired(now, now),
            true
        );

    });


    console.log("\n========================================");

    console.log(`PASSED: ${passed}`);

    console.log(`FAILED: ${failed}`);

    console.log(`TOTAL:  ${passed + failed}`);

    console.log("========================================\n");


    if (failed > 0) {

        process.exitCode = 1;

    } else {

        console.log(
            "ALL AUTHENTICATION UTILITY TESTS PASSED"
        );

    }

}


main().catch(error => {

    console.error(error.message);

    process.exitCode = 1;

});
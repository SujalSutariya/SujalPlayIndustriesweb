import {
    randomBytes,
    createHash
} from "node:crypto";


// ========================================
// SESSION CONFIGURATION
// ========================================

export const SESSION_CONFIG = Object.freeze({

    cookieName: "spi_admin_session",

    tokenBytes: 32,

    durationHours: 12

});


// ========================================
// VALIDATE TOKEN FORMAT
// ========================================

export function isValidSessionToken(token) {

    return (

        typeof token === "string" &&

        /^[a-f0-9]{64}$/.test(token)

    );

}


// ========================================
// HASH SESSION TOKEN
// ========================================

export function hashSessionToken(token) {

    if (!isValidSessionToken(token)) {

        throw new Error(
            "Invalid session token format."
        );

    }

    return createHash("sha256")

        .update(token, "utf8")

        .digest("hex");

}


// ========================================
// GENERATE NEW SESSION TOKEN
// ========================================

export function generateSessionToken() {

    const token = randomBytes(

        SESSION_CONFIG.tokenBytes

    ).toString("hex");

    return {

        token,

        tokenHash: hashSessionToken(token)

    };

}


// ========================================
// SESSION EXPIRATION
// ========================================

export function getSessionExpiry(
    now = new Date()
) {

    const duration =

        SESSION_CONFIG.durationHours *

        60 *

        60 *

        1000;

    return new Date(

        now.getTime() + duration

    );

}


// ========================================
// CHECK SESSION EXPIRATION
// ========================================

export function isSessionExpired(
    expiresAt,
    now = new Date()
) {

    const expiry = new Date(expiresAt).getTime();

    if (!Number.isFinite(expiry)) {

        return true;

    }

    return expiry <= now.getTime();

}
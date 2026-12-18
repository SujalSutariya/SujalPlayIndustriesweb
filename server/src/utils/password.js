import {
    randomBytes,
    scrypt,
    timingSafeEqual
} from "node:crypto";

import { promisify } from "node:util";


const scryptAsync = promisify(scrypt);


// ========================================
// PASSWORD CONFIGURATION
// ========================================

const CONFIG = Object.freeze({

    algorithm: "scrypt",

    version: "v1",

    N: 32768,

    r: 8,

    p: 3,

    saltLength: 16,

    keyLength: 32,

    maxmem: 64 * 1024 * 1024,

    minPasswordLength: 15,

    maxPasswordLength: 128

});


// ========================================
// PASSWORD VALIDATION
// ========================================

export function validatePassword(password) {

    if (typeof password !== "string") {

        throw new Error(
            "Password must be a string."
        );

    }

    const length = Array.from(password).length;

    if (length < CONFIG.minPasswordLength) {

        throw new Error(
            `Password must contain at least ${CONFIG.minPasswordLength} characters.`
        );

    }

    if (length > CONFIG.maxPasswordLength) {

        throw new Error(
            `Password cannot exceed ${CONFIG.maxPasswordLength} characters.`
        );

    }

    return true;

}


// ========================================
// DERIVE PASSWORD KEY
// ========================================

async function deriveKey(password, salt) {

    return scryptAsync(

        password,

        salt,

        CONFIG.keyLength,

        {
            N: CONFIG.N,

            r: CONFIG.r,

            p: CONFIG.p,

            maxmem: CONFIG.maxmem
        }

    );

}


// ========================================
// HASH PASSWORD
// ========================================

export async function hashPassword(password) {

    validatePassword(password);

    const salt = randomBytes(CONFIG.saltLength);

    const key = await deriveKey(password, salt);

    return [

        CONFIG.algorithm,

        CONFIG.version,

        CONFIG.N,

        CONFIG.r,

        CONFIG.p,

        salt.toString("hex"),

        key.toString("hex")

    ].join("$");

}


// ========================================
// VERIFY PASSWORD
// ========================================

export async function verifyPassword(
    password,
    storedHash
) {

    if (

        typeof password !== "string" ||

        typeof storedHash !== "string" ||

        Array.from(password).length >
            CONFIG.maxPasswordLength

    ) {

        return false;

    }

    const parts = storedHash.split("$");

    if (parts.length !== 7) {

        return false;

    }

    const [

        algorithm,

        version,

        N,

        r,

        p,

        saltHex,

        keyHex

    ] = parts;


    if (

        algorithm !== CONFIG.algorithm ||

        version !== CONFIG.version ||

        N !== String(CONFIG.N) ||

        r !== String(CONFIG.r) ||

        p !== String(CONFIG.p)

    ) {

        return false;

    }


    if (!/^[a-f0-9]{32}$/.test(saltHex)) {

        return false;

    }

    if (!/^[a-f0-9]{64}$/.test(keyHex)) {

        return false;

    }


    const salt = Buffer.from(saltHex, "hex");

    const storedKey = Buffer.from(keyHex, "hex");

    const suppliedKey = await deriveKey(
        password,
        salt
    );


    return timingSafeEqual(
        storedKey,
        suppliedKey
    );

}
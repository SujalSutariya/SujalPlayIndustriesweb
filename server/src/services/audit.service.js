import {

    createAuditLog

} from "../repositories/audit.repository.js";


import {

    findAdminByAuthUserId

} from "../repositories/admin.repository.js";


// ========================================
// AUTHENTICATION AUDIT EVENTS
// ========================================

const AUTH_EVENTS = Object.freeze({

    LOGIN_SUCCESS: {

        action: "LOGIN",

        outcome: "SUCCESS",

        description:
            "Administrator logged in successfully."

    },


    LOGIN_INVALID: {

        action: "LOGIN_FAILED",

        outcome: "FAILURE",

        description:
            "Invalid credentials or unauthorized administrator."

    },


    LOGIN_VALIDATION: {

        action: "LOGIN_FAILED",

        outcome: "FAILURE",

        description:
            "Invalid login request data."

    },


    LOGIN_UNAVAILABLE: {

        action: "LOGIN_FAILED",

        outcome: "FAILURE",

        description:
            "Authentication service temporarily unavailable."

    },


    LOGIN_ERROR: {

        action: "LOGIN_FAILED",

        outcome: "FAILURE",

        description:
            "Unexpected authentication error."

    },


    LOGOUT_SUCCESS: {

        action: "LOGOUT",

        outcome: "SUCCESS",

        description:
            "Administrator session revoked successfully."

    },


    LOGOUT_LOCAL: {

        action: "LOGOUT",

        outcome: "SUCCESS",

        description:
            "Local authentication cleared; remote revocation not confirmed."

    },


    LOGOUT_ERROR: {

        action: "LOGOUT",

        outcome: "FAILURE",

        description:
            "Remote session revocation could not be confirmed."

    }

});


// ========================================
// RECORD AUTHENTICATION AUDIT EVENT
// ========================================

export async function recordAuthAudit({

    event,

    admin = null,

    authUserId = null,

    requestId = null

}) {

    try {

        if (!Object.hasOwn(AUTH_EVENTS, event)) {

            throw new Error(
                "Unknown authentication audit event."
            );

        }


        const config = AUTH_EVENTS[event];


        let actor = admin;


        // Resolve an authenticated Supabase user
        // to its internal administrator profile.

        if (!actor && authUserId) {

            actor = await findAdminByAuthUserId(

                authUserId

            );

        }


        const safeRequestId =

            typeof requestId === "string" &&

            /^[a-zA-Z0-9_-]{1,100}$/.test(requestId)

                ? requestId

                : null;


        await createAuditLog({

            actorId: actor?.id ?? null,

            actorName: actor?.name ?? null,

            actorRole: actor?.role ?? null,

            action: config.action,

            outcome: config.outcome,

            entityType: "ADMIN_AUTH",

            entityId: actor?.id ?? null,

            entityLabel: actor?.name ?? null,

            description: config.description,

            requestId: safeRequestId

        });


        return true;


    } catch {

        // Do not print credentials, tokens or
        // raw database error details.

        console.error(
            "[AUDIT] Failed to write authentication audit event."
        );


        return false;

    }

}
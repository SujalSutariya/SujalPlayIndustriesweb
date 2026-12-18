    import { prisma } from "../config/database.js";


// ========================================
// UUID VALIDATION
// ========================================

function isValidUUID(value) {

    return (

        typeof value === "string" &&

        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            value
        )

    );

}


// ========================================
// EXTRACT VERIFIED JWT SESSION INFORMATION
// ========================================

function extractSessionClaims(
    accessToken
) {

    if (

        typeof accessToken !== "string" ||

        accessToken.length > 4096

    ) {

        return null;

    }


    try {

        const parts = accessToken.split(".");


        if (parts.length !== 3) {

            return null;

        }


        const payload = Buffer.from(

            parts[1],

            "base64url"

        ).toString("utf8");


        const claims = JSON.parse(payload);


        if (

            !isValidUUID(claims.sub) ||

            !isValidUUID(claims.session_id)

        ) {

            return null;

        }


        return {

            authUserId: claims.sub,

            sessionId: claims.session_id

        };


    } catch {

        return null;

    }

}


// ========================================
// VERIFY SUPABASE SESSION
// ========================================

// Only call this function after Supabase Auth has
// verified the token or issued the session.

export async function hasActiveSupabaseSession(

    accessToken,

    authUserId

) {

    if (!isValidUUID(authUserId)) {

        return false;

    }


    const claims =
        extractSessionClaims(accessToken);


    if (!claims) {

        return false;

    }


    // Confirm session identity matches the verified user.

    if (claims.authUserId !== authUserId) {

        return false;

    }


    const result = await prisma.$queryRaw`

        SELECT

            spi_auth_private.is_admin_session_active(

                ${claims.sessionId}::uuid,

                ${authUserId}::uuid

            ) AS active

    `;


    return result[0]?.active === true;

}
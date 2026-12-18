import {

    createSupabaseAuthClient

} from "../config/supabaseAuth.js";


import {

    findActiveAdminByAuthUserId

} from "../repositories/admin.repository.js";


import {

    ADMIN_COOKIE_NAMES

} from "../utils/adminCookies.js";

import {

    hasActiveSupabaseSession

} from "../repositories/adminSession.repository.js";

// ========================================
// AUTHENTICATION ERROR RESPONSE
// ========================================

function sendAuthError(
    req,
    res,
    status,
    code,
    message
) {

    return res.status(status).json({

        success: false,

        message,

        code,

        requestId:

            req.requestId ||

            res.getHeader("X-Request-ID")

    });

}


// ========================================
// VALIDATE ACCESS TOKEN FORMAT
// ========================================

function isValidAccessToken(token) {

    return (

        typeof token === "string" &&

        token.length <= 4096 &&

        /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(
            token
        )

    );

}


// ========================================
// REQUIRE ADMIN AUTHENTICATION
// ========================================

export async function requireAdminAuth(
    req,
    res,
    next
) {

    res.setHeader(
        "Cache-Control",
        "no-store"
    );


    try {

        // 1. Retrieve access token from cookie.

        const accessToken =

            req.cookies?.[
            ADMIN_COOKIE_NAMES.accessToken
            ];


        // 2. Reject missing or malformed tokens.

        if (!isValidAccessToken(accessToken)) {

            return sendAuthError(

                req,

                res,

                401,

                "AUTH_REQUIRED",

                "Admin authentication is required."

            );

        }


        // 3. Verify token through Supabase Auth.

        const supabase =
            createSupabaseAuthClient();


        const { data, error } =
            await supabase.auth.getUser(
                accessToken
            );


        if (error) {

            if (

                !error.status ||

                error.status === 429 ||

                error.status >= 500

            ) {

                return sendAuthError(

                    req,

                    res,

                    503,

                    "AUTH_UNAVAILABLE",

                    "Authentication is temporarily unavailable."

                );

            }


            return sendAuthError(

                req,

                res,

                401,

                "INVALID_SESSION",

                "Your authentication session is invalid or expired."

            );

        }


        // 4. Verify authenticated identity.

        if (

            !data?.user ||

            !data.user.email_confirmed_at

        ) {

            return sendAuthError(

                req,

                res,

                401,

                "INVALID_SESSION",

                "Invalid authentication identity."

            );

        }


        // 5. Retrieve the active admin profile.

        const admin =
            await findActiveAdminByAuthUserId(

                data.user.id

            );

        // Verify the Supabase session still exists.

        const sessionActive =
            await hasActiveSupabaseSession(

                accessToken,

                data.user.id

            );


        if (!sessionActive) {

            return sendAuthError(

                req,

                res,

                401,

                "INVALID_SESSION",

                "Your session has expired or has been revoked. Please log in again."

            );

        }


        // 6. Reject unauthorized accounts.

        if (!admin) {

            return sendAuthError(

                req,

                res,

                403,

                "ADMIN_ACCESS_DENIED",

                "You do not have active administrative access."

            );

        }


        // 7. Attach verified admin details to request.

        req.admin = Object.freeze({

            id: admin.id,

            authUserId: admin.authUserId,

            name: admin.name,

            email: admin.email,

            role: admin.role,

            status: admin.status

        });


        // 8. Continue to protected controller.

        return next();


    } catch (error) {

        return next(error);

    }

}

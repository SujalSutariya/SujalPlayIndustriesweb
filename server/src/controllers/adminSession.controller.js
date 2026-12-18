import {

    refreshAdminSession,

    logoutAdminSession

} from "../services/adminSession.service.js";


import {

    ADMIN_COOKIE_NAMES,

    setAdminAuthCookies,

    clearAdminAuthCookies

} from "../utils/adminCookies.js";

import {

    recordAuthAudit

} from "../services/audit.service.js";


// ========================================
// REFRESH SESSION CONTROLLER
// ========================================

export async function refreshAdminController(
    req,
    res,
    next
) {

    try {

        const requestId =

            req.requestId ||

            res.getHeader("X-Request-ID");


        const refreshToken =

            req.cookies?.[
                ADMIN_COOKIE_NAMES.refreshToken
            ];


        const result =
            await refreshAdminSession(
                refreshToken
            );


        // Authentication service temporarily unavailable.

        if (result.unavailable) {

            return res.status(503).json({

                success: false,

                message:
                    "Authentication is temporarily unavailable.",

                code: "AUTH_UNAVAILABLE",

                requestId

            });

        }


        // Invalid or expired refresh session.

        if (!result.success) {

            clearAdminAuthCookies(res);


            return res.status(401).json({

                success: false,

                message:
                    "Your session has expired. Please log in again.",

                code: "INVALID_SESSION",

                requestId

            });

        }


        // Set renewed authentication cookies.

        setAdminAuthCookies(

            res,

            result.session

        );


        return res.status(200).json({

            success: true,

            message:
                "Admin session refreshed successfully.",

            data: {

                admin: result.admin

            },

            requestId

        });


    } catch (error) {

        clearAdminAuthCookies(res);

        return next(error);

    }

}


// ========================================
// LOGOUT CONTROLLER
// ========================================

// ========================================
// LOGOUT CONTROLLER
// ========================================

export async function logoutAdminController(

    req,

    res

) {

    const requestId =

        req.requestId ||

        res.getHeader("X-Request-ID");


    try {

        const refreshToken =

            req.cookies?.[
                ADMIN_COOKIE_NAMES.refreshToken
            ];


        const result =
            await logoutAdminSession(

                refreshToken

            );


        clearAdminAuthCookies(res);


        if (!result.success) {

            await recordAuthAudit({

                event: "LOGOUT_ERROR",

                authUserId:
                    result.authUserId ?? null,

                requestId

            });


            return res.status(503).json({

                success: false,

                message:
                    "Browser authentication was cleared, but remote session revocation could not be confirmed.",

                code: "LOGOUT_UNAVAILABLE",

                requestId

            });

        }


        // Record successful or local-only logout.

        await recordAuthAudit({

            event:

                result.remoteRevocationConfirmed

                    ? "LOGOUT_SUCCESS"

                    : "LOGOUT_LOCAL",


            authUserId:

                result.authUserId ?? null,


            requestId

        });


        return res.status(200).json({

            success: true,

            message:
                "Admin logged out successfully.",

            data: {

                remoteRevocationConfirmed:

                    result.remoteRevocationConfirmed

            },

            requestId

        });


    } catch {

        clearAdminAuthCookies(res);


        await recordAuthAudit({

            event: "LOGOUT_ERROR",

            requestId

        });


        return res.status(503).json({

            success: false,

            message:
                "Browser authentication was cleared, but remote session revocation could not be confirmed.",

            code: "LOGOUT_UNAVAILABLE",

            requestId

        });

    }

}
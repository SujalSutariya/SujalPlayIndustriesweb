import { env } from "../config/env.js";


// ========================================
// ADMIN COOKIE CONSTANTS
// ========================================

export const ADMIN_COOKIE_NAMES = Object.freeze({

    accessToken: "spi_admin_access",

    refreshToken: "spi_admin_refresh"

});


const COOKIE_OPTIONS = {

    httpOnly: true,

    secure: env.NODE_ENV === "production",

    sameSite: "strict"


};


// ========================================
// SET AUTHENTICATION COOKIES
// ========================================

export function setAdminAuthCookies(
    res,
    session
) {

    if (

        !session?.access_token ||

        !session?.refresh_token ||

        !Number.isFinite(session.expires_in) ||

        session.expires_in <= 0

    ) {

        throw new Error(
            "Invalid authentication session."
        );

    }


    res.cookie(

        ADMIN_COOKIE_NAMES.accessToken,

        session.access_token,

        {

            ...COOKIE_OPTIONS,

            path: "/api/v1/admin",

            maxAge: session.expires_in * 1000

        }

    );


    res.cookie(

        ADMIN_COOKIE_NAMES.refreshToken,

        session.refresh_token,

        {

            ...COOKIE_OPTIONS,

            path: "/api/v1/admin/auth"

        }

    );

}


// ========================================
// CLEAR AUTHENTICATION COOKIES
// ========================================

export function clearAdminAuthCookies(res) {

    res.clearCookie(

        ADMIN_COOKIE_NAMES.accessToken,

        {

            ...COOKIE_OPTIONS,

            path: "/api/v1/admin"

        }

    );


    res.clearCookie(

        ADMIN_COOKIE_NAMES.refreshToken,

        {

            ...COOKIE_OPTIONS,

            path: "/api/v1/admin/auth"

        }

    );

}
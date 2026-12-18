import {

    createSupabaseAuthClient

} from "../config/supabaseAuth.js";


import {

    findActiveAdminByAuthUserId

} from "../repositories/admin.repository.js";

import {

    hasActiveSupabaseSession

} from "../repositories/adminSession.repository.js";

// ========================================
// VALIDATE REFRESH TOKEN
// ========================================

function isValidRefreshToken(token) {

    return (

        typeof token === "string" &&

        token.length > 0 &&

        token.length <= 4096

    );

}


// ========================================
// CHECK AUTH SERVICE AVAILABILITY
// ========================================

function isAuthUnavailable(error) {

    return (

        !error.status ||

        error.status === 429 ||

        error.status >= 500

    );

}


// ========================================
// REFRESH ADMIN SESSION
// ========================================

export async function refreshAdminSession(
    refreshToken
) {

    if (!isValidRefreshToken(refreshToken)) {

        return {
            success: false
        };

    }


    const supabase =
        createSupabaseAuthClient();


    let hasSession = false;

    let sessionIssued = false;


    try {

        // 1. Refresh Supabase authentication session.

        const { data, error } =
            await supabase.auth.refreshSession({

                refresh_token: refreshToken

            });


        if (error) {

            return {

                success: false,

                unavailable: isAuthUnavailable(error)

            };

        }


        if (!data?.session) {

            return {
                success: false
            };

        }


        hasSession = true;


        if (

            !data.user ||

            !data.user.email_confirmed_at

        ) {

            return {
                success: false
            };

        }


        // 2. Check whether the admin is still active.

        const admin =
            await findActiveAdminByAuthUserId(

                data.user.id

            );

        const sessionActive =
            await hasActiveSupabaseSession(

                data.session.access_token,

                data.user.id

            );


        if (!sessionActive) {

            return {

                success: false

            };

        }


        if (!admin) {

            return {
                success: false
            };

        }


        // 3. Return renewed session and admin profile.

        sessionIssued = true;


        return {

            success: true,

            session: data.session,

            admin: {

                id: admin.id,

                name: admin.name,

                email: admin.email,

                role: admin.role,

                status: admin.status

            }

        };


    } finally {

        // Reject sessions belonging to unauthorized admins.

        if (hasSession && !sessionIssued) {

            try {

                await supabase.auth.signOut({

                    scope: "local"

                });

            } catch {

                // Never return the rejected session.

            }

        }

    }

}


// ========================================
// LOGOUT ADMIN SESSION
// ========================================

export async function logoutAdminSession(
    refreshToken
) {

    if (!isValidRefreshToken(refreshToken)) {

        return {

            success: true,

            remoteRevocationConfirmed: false

        };

    }


    const supabase =
        createSupabaseAuthClient();


    // Retrieve the current authentication session.

    const { data, error } =
        await supabase.auth.refreshSession({

            refresh_token: refreshToken

        });


    if (error) {

        if (isAuthUnavailable(error)) {

            return {

                success: false

            };

        }


        // Session is already invalid or unavailable.

        return {

            success: !logoutError,

            remoteRevocationConfirmed: !logoutError,

            authUserId:

                data.user?.id ||

                data.session?.user?.id ||

                null

        };

    }


    if (!data?.session) {

        return {

            success: true,

            remoteRevocationConfirmed: false

        };

    }


    // Revoke the current session, not every device.

    const { error: logoutError } =
        await supabase.auth.signOut({

            scope: "local"

        });


    return {

        success: !logoutError,

        remoteRevocationConfirmed: !logoutError

    };

}
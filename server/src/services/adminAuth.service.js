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
// ADMIN LOGIN SERVICE
// ========================================

export async function loginAdmin({
    email,
    password
}) {

    const supabase =
        createSupabaseAuthClient();

    let sessionIssued = false;

    let hasSession = false;


    try {

        // 1. Authenticate using Supabase Auth.

        const { data, error } =
            await supabase.auth.signInWithPassword({

                email,

                password

            });


        if (error) {

            if (

                error.status === 429 ||

                error.status >= 500 ||

                !error.status

            ) {

                return {

                    success: false,

                    unavailable: true

                };

            }


            return {

                success: false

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


        // 2. Verify the corresponding admin account.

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


        // 3. Prepare authenticated admin data.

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

        // Revoke an authentication session when the
        // authenticated user does not have admin access.

        if (hasSession && !sessionIssued) {

            try {

                await supabase.auth.signOut({

                    scope: "local"

                });

            } catch {

                // Never return tokens to the rejected user.

            }

        }

    }

}
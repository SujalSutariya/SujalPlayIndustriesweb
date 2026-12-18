import {

    adminLoginSchema

} from "../validators/adminAuth.validator.js";


import {

    loginAdmin

} from "../services/adminAuth.service.js";


import {

    setAdminAuthCookies

} from "../utils/adminCookies.js";


import {

    recordAuthAudit

} from "../services/audit.service.js";




// ========================================
// ADMIN LOGIN CONTROLLER
// ========================================

export async function adminLoginController(

    req,

    res,

    next

) {

    const requestId =

        req.requestId ||

        res.getHeader("X-Request-ID");


    try {

        // 1. Validate login data.

        const validated =

            adminLoginSchema.safeParse(req.body);


        if (!validated.success) {

            await recordAuthAudit({

                event: "LOGIN_VALIDATION",

                requestId

            });


            return res.status(400).json({

                success: false,

                message:
                    "A valid email and password are required.",

                code: "VALIDATION_ERROR",

                requestId

            });

        }


        // 2. Authenticate administrator.

        const result = await loginAdmin(

            validated.data

        );


        // 3. Handle authentication service failure.

        if (result.unavailable) {

            await recordAuthAudit({

                event: "LOGIN_UNAVAILABLE",

                requestId

            });


            return res.status(503).json({

                success: false,

                message:
                    "Authentication is temporarily unavailable. Please try again later.",

                code: "AUTH_UNAVAILABLE",

                requestId

            });

        }


        // 4. Reject invalid credentials.

        if (!result.success) {

            await recordAuthAudit({

                event: "LOGIN_INVALID",

                requestId

            });


            return res.status(401).json({

                success: false,

                message:
                    "Invalid login credentials or unauthorized account.",

                code: "INVALID_CREDENTIALS",

                requestId

            });

        }


        // 5. Create authentication cookies.

        setAdminAuthCookies(

            res,

            result.session

        );


        // 6. Record successful administrator login.

        await recordAuthAudit({

            event: "LOGIN_SUCCESS",

            admin: result.admin,

            requestId

        });


        // 7. Return safe administrator profile.

        return res.status(200).json({

            success: true,

            message:
                "Admin login successful.",

            data: {

                admin: result.admin

            },

            requestId

        });


    } catch (error) {

        await recordAuthAudit({

            event: "LOGIN_ERROR",

            requestId

        });


        return next(error);

    }

}
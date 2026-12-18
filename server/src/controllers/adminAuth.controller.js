import {

    adminLoginSchema

} from "../validators/adminAuth.validator.js";


import {

    loginAdmin

} from "../services/adminAuth.service.js";


import {

    setAdminAuthCookies

} from "../utils/adminCookies.js";


// ========================================
// ADMIN LOGIN CONTROLLER
// ========================================

export async function adminLoginController(
    req,
    res,
    next
) {

    try {

        const requestId =

            req.requestId ||

            res.getHeader("X-Request-ID");


        // 1. Validate submitted data.

        const validated =
            adminLoginSchema.safeParse(req.body);


        if (!validated.success) {

            return res.status(400).json({

                success: false,

                message:
                    "A valid email and password are required.",

                code: "VALIDATION_ERROR",

                requestId

            });

        }


        // 2. Authenticate admin.

        const result = await loginAdmin(

            validated.data

        );


        // 3. Handle authentication service failure.

        if (result.unavailable) {

            return res.status(503).json({

                success: false,

                message:
                    "Authentication is temporarily unavailable. Please try again later.",

                code: "AUTH_UNAVAILABLE",

                requestId

            });

        }


        // 4. Reject invalid or unauthorized accounts.

        if (!result.success) {

            return res.status(401).json({

                success: false,

                message:
                    "Invalid login credentials or unauthorized account.",

                code: "INVALID_CREDENTIALS",

                requestId

            });

        }


        // 5. Set authentication cookies.

        setAdminAuthCookies(

            res,

            result.session

        );


        // 6. Return safe admin profile.

        return res.status(200).json({

            success: true,

            message: "Admin login successful.",

            data: {

                admin: result.admin

            },

            requestId

        });


    } catch (error) {

        return next(error);

    }

}
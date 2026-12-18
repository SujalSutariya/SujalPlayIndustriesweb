import {

    hasPermission,

    isKnownPermission

} from "../config/adminPermissions.js";


// ========================================
// COMMON ERROR RESPONSE
// ========================================

function sendPermissionError(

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
// REQUIRE SPECIFIC PERMISSION
// ========================================

export function requirePermission(permission) {

    // Fail immediately if the route has
    // an incorrectly configured permission.

    if (!isKnownPermission(permission)) {

        throw new Error(

            `Unknown admin permission: ${permission}`

        );

    }


    return function (req, res, next) {

        // 1. Confirm authenticated admin.

        if (!req.admin) {

            return sendPermissionError(

                req,

                res,

                401,

                "AUTH_REQUIRED",

                "Admin authentication is required."

            );

        }


        // 2. Confirm account is active.

        if (req.admin.status !== "ACTIVE") {

            return sendPermissionError(

                req,

                res,

                403,

                "ADMIN_ACCESS_DENIED",

                "Your admin account does not have active access."

            );

        }


        // 3. Check database-verified admin role.

        const permitted = hasPermission(

            req.admin.role,

            permission

        );


        // 4. Reject insufficient permission.

        if (!permitted) {

            return sendPermissionError(

                req,

                res,

                403,

                "PERMISSION_DENIED",

                "You do not have permission to perform this action."

            );

        }


        // 5. Continue to authorized controller.

        return next();

    };

}
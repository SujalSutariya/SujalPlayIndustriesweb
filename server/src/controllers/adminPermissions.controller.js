import {

    getRolePermissions

} from "../config/adminPermissions.js";


// ========================================
// GET CURRENT ADMIN PERMISSIONS
// ========================================

export function getAdminPermissionsController(
    req,
    res
) {

    if (!req.admin) {

        return res.status(401).json({

            success: false,

            message:
                "Admin authentication is required.",

            code: "AUTH_REQUIRED"

        });

    }


    const permissions =
        getRolePermissions(

            req.admin.role

        );


    return res.status(200).json({

        success: true,

        message:
            "Admin permissions retrieved successfully.",


        data: {

            role: req.admin.role,

            permissions

        },


        requestId:

            req.requestId ||

            res.getHeader("X-Request-ID")

    });

}
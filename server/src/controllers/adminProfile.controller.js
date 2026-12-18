// ========================================
// GET CURRENT ADMIN PROFILE
// ========================================

export function getCurrentAdminController(
    req,
    res
) {

    const admin = req.admin;


    if (!admin) {

        return res.status(401).json({

            success: false,

            message:
                "Admin authentication is required.",

            code: "AUTH_REQUIRED",

            requestId:

                req.requestId ||

                res.getHeader("X-Request-ID")

        });

    }


    return res.status(200).json({

        success: true,

        message:
            "Admin profile retrieved successfully.",

        data: {

            admin: {

                id: admin.id,

                name: admin.name,

                email: admin.email,

                role: admin.role,

                status: admin.status

            }

        },

        requestId:

            req.requestId ||

            res.getHeader("X-Request-ID")

    });

}
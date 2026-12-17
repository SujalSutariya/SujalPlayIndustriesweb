
import {

    createPublicEnquiry

} from "../../services/public/enquiry.service.js";


// ==========================================
// SUBMIT CUSTOMER ENQUIRY
// ==========================================

export async function submitEnquiry(req, res) {

    const data = req.validated.body;


    // Customer information must not be cached.

    res.set("Cache-Control", "no-store");


    const result =
        await createPublicEnquiry(data);


    // Duplicate submission protection.

    if (result.duplicate) {

        return res.status(409).json({

            success: false,

            message:

                "This enquiry has already been submitted. Please do not submit it again.",

            code:

                "DUPLICATE_SUBMISSION"

        });

    }


    return res.status(201).json({

        success: true,

        message:

            "Your enquiry has been submitted successfully.",

        data: {

            enquiryNumber:
                result.enquiryNumber,

            submittedAt:
                result.submittedAt,

            enquiryType:
                result.enquiryType,

            productCount:
                result.productCount,

            totalQuantity:
                result.totalQuantity

        }

    });

}

import {deliver} from "../../services/enquiryMail.js";

import {

    createPublicEnquiry

} from "../../services/public/enquiry.service.js";


// ==========================================
// SUBMIT CUSTOMER ENQUIRY
// ==========================================

export async function submitEnquiry(req, res) {

    const data = req.validated.body;

    res.set("Cache-Control", "no-store");


    const result =
        await createPublicEnquiry(data);


    // The submission key has already been used.

    if (result.duplicate) {

        return res.status(409).json({

            success: false,

            message:
                "This submission has already been received. Do not submit it again.",

            code: "DUPLICATE_SUBMISSION"

        });

    }


    void deliver(data,result).catch(()=>console.error("Mail configuration failed",result.enquiryNumber));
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

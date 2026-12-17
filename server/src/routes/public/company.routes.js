
import { Router } from "express";

import {

    getCompany,

    getContact,

    getBranding,

    getSocial

} from "../../controllers/public/company.controller.js";


const router = Router();


router.get(
    "/",
    getCompany
);

router.get(
    "/contact",
    getContact
);

router.get(
    "/branding",
    getBranding
);

router.get(
    "/social",
    getSocial
);


export default router;

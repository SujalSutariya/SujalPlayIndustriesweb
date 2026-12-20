import {inbox,report} from "./inbox.js";
import { Router } from "express";

import { prisma } from "../../config/database.js";

import {

    PERMISSIONS as P,

    hasPermission

} from "../../config/adminPermissions.js";


import {

    requirePermission

} from "../../middleware/requirePermission.js";


const router = Router();


// ========================================
// DATE AND TIME CONFIGURATION
// ========================================

const DAY = 86400000;

const OFFSET = 330 * 60000;

// Indian Standard Time UTC +05:30


// ========================================
// ADMIN DASHBOARD API
// ========================================

router.get(

    "/",

    requirePermission(P.DASHBOARD_VIEW),

    async (req, res, next) => {

        try {

            const can = (key) =>

                hasPermission(req.admin.role, key);


            const now = Date.now();


            const start =

                Math.floor((now + OFFSET) / DAY)

                * DAY - OFFSET - 13 * DAY;


            const data = {};

            const tasks = [];


            // ========================================
            // DATABASE QUERY HELPER
            // ========================================

            function load(key, query) {

                tasks.push(

                    Promise.resolve(query)

                        .then((value) => {

                            data[key] = value;

                        })

                );

            }


            // ========================================
            // PRODUCT STATISTICS
            // ========================================

            if (can(P.PRODUCTS_VIEW)) {

                load(

                    "products",

                    prisma.product.count()

                );

            }


            // ========================================
            // CATEGORY STATISTICS
            // ========================================

            if (can(P.CATEGORIES_VIEW)) {

                load(

                    "categories",

                    prisma.category.count()

                );

            }


            // ========================================
            // PROJECT STATISTICS
            // ========================================

            if (can(P.PROJECTS_MANAGE)) {

                load(

                    "projects",

                    prisma.project.count()

                );

            }


            // ========================================
            // MEDIA STATISTICS
            // ========================================

            if (can(P.MEDIA_VIEW)) {

                load(

                    "media",

                    prisma.media.count({

                        where: {

                            deletedAt: null

                        }

                    })

                );


                load(

                    "drafts",

                    prisma.media.count({

                        where: {

                            deletedAt: null,

                            isPublic: false

                        }

                    })

                );


                // RECENT MEDIA FILES

                load(

                    "files",

                    prisma.media.findMany({

                        where: {

                            deletedAt: null

                        },

                        orderBy: [

                            {

                                createdAt: "desc"

                            },

                            {

                                id: "desc"

                            }

                        ],

                        take: 8,

                        select: {

                            id: true,

                            originalName: true,

                            title: true,

                            type: true,

                            isPublic: true,

                            createdAt: true

                        }

                    })

                );

            }


            // ========================================
            // RECENT ADMIN ACTIVITY
            // ========================================

            if (can(P.AUDIT_VIEW)) {

                load(

                    "events",

                    prisma.auditLog.findMany({

                        orderBy: [

                            {

                                createdAt: "desc"

                            },

                            {

                                id: "desc"

                            }

                        ],

                        take: 12,

                        select: {

                            id: true,

                            actorName: true,

                            action: true,

                            entityType: true,

                            outcome: true,

                            createdAt: true

                        }

                    })

                );

            }


            // ========================================
            // CUSTOMER ENQUIRY STATISTICS
            // ========================================

            if (can(P.ENQUIRIES_VIEW)) {

                load(

                    "enquiries",

                    prisma.enquiry.count()

                );


                load(

                    "newEnquiries",

                    prisma.enquiry.count({

                        where: {

                            status: "NEW"

                        }

                    })

                );


                // RECENT CUSTOMER ENQUIRIES

                load(

                    "recent",

                    prisma.enquiry.findMany({

                        take: 10,

                        orderBy: [

                            {

                                createdAt: "desc"

                            },

                            {

                                id: "desc"

                            }

                        ],

                        select: {

                            id: true,

                            createdAt: true,

                            status: true

                        }

                    })

                );


                // ========================================
                // LAST 14 DAYS ENQUIRY CHART
                // ========================================

                load(

                    "trend",

                    prisma.enquiry

                        .findMany({

                            where: {

                                createdAt: {

                                    gte: new Date(start),

                                    lt: new Date(
                                        start + 14 * DAY
                                    )

                                }

                            },

                            select: {

                                createdAt: true

                            }

                        })

                        .then((rows) => {

                            const days = Array.from(

                                { length: 14 },

                                (_, i) => ({

                                    date: new Date(

                                        start + i * DAY + OFFSET

                                    )

                                        .toISOString()

                                        .slice(0, 10),

                                    count: 0

                                })

                            );


                            for (const row of rows) {

                                const index = Math.floor(

                                    (

                                        row.createdAt.getTime()

                                        - start

                                    ) / DAY

                                );


                                if (index >= 0 && index < 14) {

                                    days[index].count++;

                                }

                            }


                            return days;

                        })

                );

            }


            // ========================================
            // EXECUTE ALL DASHBOARD QUERIES
            // ========================================

            await Promise.all(tasks);


            return res

                .set("Cache-Control", "no-store")

                .status(200)

                .json({

                    success: true,

                    data,

                    requestId: req.requestId

                });


        } catch (error) {

            return next(error);

        }

    }

);


export default router;

router.get("/categories", requirePermission(P.CATEGORIES_VIEW), async (req,res,next)=>{
 try {
  const select={id:true,name:true};
  const [parents,children]=await prisma.$transaction([
   prisma.category.findMany({select,orderBy:{name:"asc"}}),
   prisma.subcategory.findMany({select:{...select,categoryId:true},orderBy:{name:"asc"}})
  ]);
  const groups=new Map(parents.map(p=>[p.id,{...p,children:[]}]));
  for(const child of children) groups.get(child.categoryId)?.children.push(child);
  res.set("Cache-Control","no-store").json({success:true,data:Array.from(groups.values()),requestId:req.requestId});
 } catch(error){next(error)}
});

router.get("/inbox",requirePermission(P.ENQUIRIES_VIEW),async(req,res,next)=>{
 try{res.set("Cache-Control","no-store").json({success:true,data:await inbox(prisma)})}
 catch(e){next(e)}
})
router.get("/analytics",requirePermission(P.ENQUIRIES_VIEW),async(req,res,next)=>{
 try{res.set("Cache-Control","no-store").json({success:true,data:await report(prisma,req.query.days)})}
 catch(e){next(e)}
})

import { prisma } from "../src/config/database.js";

import {
    createSupabaseAuthClient
} from "../src/config/supabaseAuth.js";

import {
    ADMIN_ROLES,
    ADMIN_STATUS,
    findActiveAdminByAuthUserId
} from "../src/repositories/admin.repository.js";


// ========================================
// BOOTSTRAP SUPER ADMIN
// ========================================

async function main() {

    const name = process.argv[2]?.trim();

    const email =
        process.argv[3]?.trim().toLowerCase();

    const password =
        process.env.SPI_BOOTSTRAP_PASSWORD;


    // Remove password from the Node process environment.

    delete process.env.SPI_BOOTSTRAP_PASSWORD;


    if (!name || name.length > 150) {

        throw new Error(
            "A valid admin name is required."
        );

    }


    if (

        !email ||

        email.length > 255 ||

        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

    ) {

        throw new Error(
            "A valid admin email is required."
        );

    }


    if (!password) {

        throw new Error(
            "Admin password was not supplied."
        );

    }


    const supabase =
        createSupabaseAuthClient();


    try {

        console.log("\n========================================");

        console.log("SUJAL PLAY INDUSTRIES");

        console.log("SUPER ADMIN ACCOUNT SETUP");

        console.log("========================================\n");


        // 1. VERIFY SUPABASE AUTH ACCOUNT

        const { data, error } =
            await supabase.auth.signInWithPassword({

                email,

                password

            });


        if (error || !data.user || !data.session) {

            throw new Error(
                "Supabase authentication failed. Verify your credentials and account confirmation."
            );

        }


        console.log(
            "PASS: Supabase authentication successful"
        );


        // 2. VERIFY AUTHENTICATED IDENTITY

        const {

            data: verifiedData,

            error: verificationError

        } = await supabase.auth.getUser(
            data.session.access_token
        );


        const authUser = verifiedData?.user;


        if (

            verificationError ||

            !authUser ||

            !authUser.email_confirmed_at ||

            authUser.email?.toLowerCase() !== email

        ) {

            throw new Error(
                "Authenticated user verification failed."
            );

        }


        console.log(
            "PASS: Authentication identity verified"
        );


        // 3. LINK ADMIN ACCOUNT

        const result = await prisma.$transaction(

            async (tx) => {

                const existing =
                    await tx.adminUser.findFirst({

                        where: {

                            OR: [

                                {
                                    authUserId: authUser.id
                                },

                                {
                                    email: {
                                        equals: email,
                                        mode: "insensitive"
                                    }
                                }

                            ]

                        }

                    });


                if (existing) {

                    if (

                        existing.authUserId === authUser.id &&

                        existing.email.toLowerCase() === email &&

                        existing.role === ADMIN_ROLES.SUPER_ADMIN &&

                        existing.status === ADMIN_STATUS.ACTIVE

                    ) {

                        return {

                            admin: existing,

                            created: false

                        };

                    }


                    throw new Error(
                        "An existing admin profile conflicts with this account. No existing permissions were changed."
                    );

                }


                const superAdmin =
                    await tx.adminUser.findFirst({

                        where: {

                            role: ADMIN_ROLES.SUPER_ADMIN

                        },

                        select: {
                            id: true
                        }

                    });


                if (superAdmin) {

                    throw new Error(
                        "A Super Admin already exists. Bootstrap cannot create another."
                    );

                }


                const admin =
                    await tx.adminUser.create({

                        data: {

                            authUserId: authUser.id,

                            name,

                            email,

                            role: ADMIN_ROLES.SUPER_ADMIN,

                            status: ADMIN_STATUS.ACTIVE

                        }

                    });


                return {

                    admin,

                    created: true

                };

            },

            {

                isolationLevel: "Serializable"

            }

        );


        console.log(

            result.created

                ? "PASS: Super Admin profile created"

                : "PASS: Super Admin already exists"

        );


        // 4. VERIFY ACTIVE ADMIN PROFILE

        const profile =
            await findActiveAdminByAuthUserId(
                authUser.id
            );


        if (

            !profile ||

            profile.role !== ADMIN_ROLES.SUPER_ADMIN

        ) {

            throw new Error(
                "Super Admin profile verification failed."
            );

        }


        console.log(
            "PASS: Active admin profile verified"
        );


        console.log("\n========================================");

        console.log(`NAME:   ${profile.name}`);

        console.log(`EMAIL:  ${profile.email}`);

        console.log(`ROLE:   ${profile.role}`);

        console.log(`STATUS: ${profile.status}`);

        console.log("========================================");

        console.log(
            "\nSUPER ADMIN SETUP COMPLETED"
        );


    } finally {

        // Revoke the temporary bootstrap refresh session.

        try {

            const { error } =
                await supabase.auth.signOut({
                    scope: "local"
                });

            if (error) {

                console.warn(
                    "Temporary session cleanup could not be confirmed."
                );

            }

        } catch {

            console.warn(
                "Temporary session cleanup could not be confirmed."
            );

        }

    }

}


main()

    .catch(error => {

        console.error(
            "\nSUPER ADMIN SETUP FAILED"
        );

        console.error(error.message);

        process.exitCode = 1;

    })

    .finally(async () => {

        await prisma.$disconnect();

    });
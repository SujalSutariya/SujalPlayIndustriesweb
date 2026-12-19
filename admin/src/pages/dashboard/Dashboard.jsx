import { useState } from "react";

import {

    ShieldCheck,

    LogOut,

    LoaderCircle

} from "lucide-react";

import toast from "react-hot-toast";

import { logoutAdmin } from "../../api/auth.api";


export default function Dashboard({

    admin,

    onLogout

}) {

    const [loading, setLoading] = useState(false);


    async function handleLogout() {

        if (loading) return;

        try {

            setLoading(true);

            await logoutAdmin();

            toast.success(
                "Logged out successfully."
            );

            onLogout();

        } catch (error) {

            if (error.response?.status === 503) {

                toast.error(
                    "Local session cleared. Remote logout could not be confirmed."
                );

                onLogout();

                return;

            }


            toast.error(
                "Unable to confirm logout. Please try again."
            );

        } finally {

            setLoading(false);

        }

    }


    return (

        <main className="spi-setup">

            <section className="spi-setup-card">

                <div className="spi-setup-brand">

                    <div className="spi-setup-logo">

                        SPI<span>.</span>

                    </div>

                    <ShieldCheck size={32} />

                </div>


                <div className="spi-setup-content">

                    <p className="spi-setup-company">

                        ADMIN WORKSPACE

                    </p>


                    <h1>

                        Welcome,

                        <br />

                        <span>{admin.name}</span>

                    </h1>


                    <p className="spi-setup-description">

                        You are signed in to Sujal Play Industries.

                    </p>

                </div>


                <div className="spi-setup-server">

                    <ShieldCheck size={22} />

                    <div>

                        <strong>

                            {admin.role.replaceAll("_", " ")}

                        </strong>

                        <p>{admin.email}</p>

                    </div>

                </div>


                <button

                    type="button"

                    className="spi-setup-button"

                    onClick={handleLogout}

                    disabled={loading}

                >

                    {loading

                        ? "Signing out..."

                        : "Sign out"

                    }


                    {loading

                        ? <LoaderCircle
                            className="spi-setup-spin"
                            size={20}
                        />

                        : <LogOut size={20} />

                    }

                </button>

            </section>

        </main>

    );

}
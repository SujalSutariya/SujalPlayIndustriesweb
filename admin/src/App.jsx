import { useState } from "react";

import {

    ShieldCheck,

    Server,

    ArrowRight,

    LoaderCircle,

    CheckCircle2,

    AlertCircle

} from "lucide-react";

import { motion } from "motion/react";

import { getCurrentAdmin } from "./api/auth.api";

import "./styles/setup.css";


export default function App() {

    const [status, setStatus] = useState("idle");

    const [message, setMessage] = useState("");


    async function checkConnection() {

        setStatus("loading");

        setMessage("");


        try {

            const result = await getCurrentAdmin();


            if (!result.success || !result.data?.admin) {

                throw new Error("Unexpected API response.");

            }


            setStatus("success");

            setMessage(
                "Backend connected. Active admin session found."
            );


        } catch (error) {

            if (

                error.response?.status === 401 &&

                [

                    "AUTH_REQUIRED",

                    "INVALID_SESSION"

                ].includes(error.response?.data?.code)

            ) {

                setStatus("success");

                setMessage(
                    "Backend connected. Authentication is required."
                );

                return;

            }


            setStatus("error");

            setMessage(

                error.response?.data?.message ||

                "Unable to connect to the admin backend."

            );

        }

    }


    return (

        <main className="spi-setup">

            <motion.section

                className="spi-setup-card"

                initial={{

                    opacity: 0,

                    y: 24,

                    scale: 0.97

                }}

                animate={{

                    opacity: 1,

                    y: 0,

                    scale: 1

                }}

                transition={{

                    duration: 0.5

                }}

            >

                <div className="spi-setup-brand">

                    <div className="spi-setup-logo">

                        SPI<span>.</span>

                    </div>

                    <ShieldCheck size={30} />

                </div>


                <div className="spi-setup-content">

                    <p className="spi-setup-company">

                        SUJAL PLAY INDUSTRIES

                    </p>


                    <h1>

                        Admin

                        <br />

                        <span>Workspace.</span>

                    </h1>


                    <p className="spi-setup-description">

                        Verify the connection to your
                        administration server.

                    </p>

                </div>


                <div className="spi-setup-server">

                    <Server size={21} />

                    <div>

                        <strong>Administration API</strong>

                        <p>

                            {import.meta.env.VITE_API_BASE_URL}

                        </p>

                    </div>

                </div>


                <button

                    type="button"

                    onClick={checkConnection}

                    disabled={status === "loading"}

                    className="spi-setup-button"

                >

                    {status === "loading"

                        ? "Checking connection..."

                        : "Test connection"

                    }


                    {status === "loading" ? (

                        <LoaderCircle
                            className="spi-setup-spin"
                            size={20}
                        />

                    ) : (

                        <ArrowRight size={20} />

                    )}

                </button>


                {message && (

                    <div

                        role="status"

                        className={`spi-setup-message ${status}`}

                    >

                        {status === "success" ? (

                            <CheckCircle2 size={18} />

                        ) : (

                            <AlertCircle size={18} />

                        )}

                        {message}

                    </div>

                )}

            </motion.section>

        </main>

    );

}
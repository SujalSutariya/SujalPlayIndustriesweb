import { useState } from "react";

import {

    Mail,

    LockKeyhole,

    Eye,

    EyeOff,

    ArrowRight,

    LoaderCircle,

    ShieldCheck,

    CircleAlert

} from "lucide-react";

import {

    motion,

    useReducedMotion

} from "motion/react";

import {

    loginAdmin

} from "../../api/auth.api";

import "./Login.css";

import { branding } from "../../config/branding";


const tagline = [

    "Khushiyon",

    "Ka Khajana."

];


export default function Login({ onLogin }) {

    const reduceMotion = useReducedMotion();

    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [logoError, setLogoError] = useState(false);

    const [imageError, setImageError] = useState(false);


    async function handleLogin(event) {

        event.preventDefault();

        if (loading) return;

        setError("");


        if (!email.trim() || !password) {

            setError(
                "Please enter your email address and password."
            );

            return;

        }


        try {

            setLoading(true);


            const result = await loginAdmin({

                email: email.trim().toLowerCase(),

                password

            });


            if (!result.success || !result.data?.admin) {

                setError(
                    "Unable to verify your administrator account."
                );

                return;

            }


            setPassword("");

            await onLogin(result.data.admin);


        } catch (err) {

            const status = err.response?.status;


            if (status === 401) {

                setError(
                    "Invalid email or password, or your account does not have access."
                );

            } else if (status === 403) {

                setError(
                    "Access denied. Please contact your administrator."
                );

            } else if (status === 429) {

                setError(
                    "Too many login attempts. Please try again later."
                );

            } else if (status === 503) {

                setError(
                    "Authentication service is temporarily unavailable."
                );

            } else if (!err.response) {

                setError(
                    "Unable to connect to the server. Please check your connection."
                );

            } else {

                setError(
                    "Something went wrong. Please try again."
                );

            }

        } finally {

            setLoading(false);

        }

    }


    return (

        <main className="spi-login">


            {/* LEFT BRANDING SECTION */}

            <section className="spi-login-visual">

                {!imageError && (

                    <img

                        src={branding.login}

                        alt="Sujal Play Industries playground installation"

                        className="spi-login-background"

                        onError={() => setImageError(true)}

                    />

                )}


                <div className="spi-login-overlay" />


                <div className="spi-login-visual-content">


                    <motion.div

                        className="spi-login-identity"

                        initial={
                            reduceMotion
                                ? false
                                : { opacity: 0, y: -20 }
                        }

                        animate={{
                            opacity: 1,
                            y: 0
                        }}

                        transition={{
                            duration: 0.7
                        }}

                    >

                        <span className="spi-login-brand-dot" />

                        SUJAL PLAY INDUSTRIES

                    </motion.div>


                    <div className="spi-login-branding">

                        <motion.p

                            className="spi-login-established"

                            initial={
                                reduceMotion
                                    ? false
                                    : { opacity: 0, x: -25 }
                            }

                            animate={{
                                opacity: 1,
                                x: 0
                            }}

                            transition={{
                                duration: 0.7,
                                delay: 0.2
                            }}

                        >

                            ESTABLISHED IN 2005

                        </motion.p>


                        <h2 aria-label="Khushiyon Ka Khajana.">

                            {tagline.map((line, index) => (

                                <span

                                    key={line}

                                    className="spi-login-text-mask"

                                    aria-hidden="true"

                                >

                                    <motion.span

                                        initial={

                                            reduceMotion

                                                ? false

                                                : {

                                                    y: "115%",

                                                    rotate: 4

                                                }

                                        }

                                        animate={{

                                            y: "0%",

                                            rotate: 0

                                        }}

                                        transition={{

                                            duration: 0.95,

                                            delay: 0.3 + index * 0.16,

                                            ease: [0.22, 1, 0.36, 1]

                                        }}

                                    >

                                        {line}

                                    </motion.span>

                                </span>

                            ))}

                        </h2>


                        <motion.div

                            className="spi-login-accent"

                            initial={
                                reduceMotion
                                    ? false
                                    : { scaleX: 0 }
                            }

                            animate={{ scaleX: 1 }}

                            transition={{

                                duration: 0.9,

                                delay: 0.8

                            }}

                        />


                        <motion.p

                            className="spi-login-motto"

                            initial={
                                reduceMotion
                                    ? false
                                    : {
                                        opacity: 0,
                                        letterSpacing: "0px"
                                    }
                            }

                            animate={{

                                opacity: 1,

                                letterSpacing: "4px"

                            }}

                            transition={{

                                duration: 1,

                                delay: 0.9

                            }}

                        >

                            PLAY. LEARN. GROW.

                        </motion.p>

                    </div>


                    <p className="spi-login-location">

                        Bharuch, Gujarat, India

                    </p>

                </div>

            </section>


            {/* RIGHT LOGIN SECTION */}

            <section className="spi-login-panel">

                <motion.div

                    className="spi-login-form-wrapper"

                    initial={

                        reduceMotion

                            ? false

                            : {

                                opacity: 0,

                                y: 24

                            }

                    }

                    animate={{

                        opacity: 1,

                        y: 0

                    }}

                    transition={{

                        duration: 0.7,

                        delay: 0.15,

                        ease: [0.22, 1, 0.36, 1]

                    }}

                >


                    <div className="spi-login-logo">

                        {!logoError ? (

                            <img

                                src={branding.logo}

                                alt="Sujal Play Industries"

                                onError={() => setLogoError(true)}

                            />

                        ) : (

                            <div className="spi-login-logo-fallback">

                                SPI<span>.</span>

                            </div>

                        )}

                    </div>


                    <div className="spi-login-heading">

                        <h1>

                            Welcome back<span>.</span>

                        </h1>

                        <p>

                            Sign in to your admin workspace.

                        </p>

                    </div>


                    <form

                        onSubmit={handleLogin}

                        className="spi-login-form"

                    >


                        {/* EMAIL INPUT */}

                        <div className="spi-login-field">

                            <label htmlFor="admin-email">

                                Email address

                            </label>


                            <div className="spi-login-input">

                                <Mail size={19} />


                                <input

                                    id="admin-email"

                                    type="email"

                                    placeholder="Enter your email address"

                                    value={email}

                                    autoComplete="username"

                                    maxLength={255}

                                    disabled={loading}

                                    onChange={(event) => {

                                        setEmail(event.target.value);

                                        setError("");

                                    }}

                                    required

                                />

                            </div>

                        </div>


                        {/* PASSWORD INPUT */}

                        <div className="spi-login-field">

                            <label htmlFor="admin-password">

                                Password

                            </label>


                            <div className="spi-login-input">

                                <LockKeyhole size={19} />


                                <input

                                    id="admin-password"

                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }

                                    placeholder="Enter your password"

                                    value={password}

                                    autoComplete="current-password"

                                    maxLength={1024}

                                    disabled={loading}

                                    onChange={(event) => {

                                        setPassword(event.target.value);

                                        setError("");

                                    }}

                                    required

                                />


                                <button

                                    type="button"

                                    className="spi-login-eye"

                                    disabled={loading}

                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }

                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }

                                >

                                    {showPassword

                                        ? <EyeOff size={19} />

                                        : <Eye size={19} />

                                    }

                                </button>

                            </div>

                        </div>


                        {/* ERROR MESSAGE */}

                        {error && (

                            <motion.div

                                className="spi-login-error"

                                role="alert"

                                initial={
                                    reduceMotion
                                        ? false
                                        : { opacity: 0, y: -6 }
                                }

                                animate={{

                                    opacity: 1,

                                    y: 0

                                }}

                            >

                                <CircleAlert size={18} />

                                <span>{error}</span>

                            </motion.div>

                        )}


                        {/* SUBMIT BUTTON */}

                        <button

                            className="spi-login-submit"

                            type="submit"

                            disabled={loading}

                            aria-busy={loading}

                        >

                            {loading ? (

                                <>

                                    <LoaderCircle

                                        size={20}

                                        className="spi-login-spinner"

                                    />

                                    Signing in...

                                </>

                            ) : (

                                <>

                                    Sign in

                                    <ArrowRight size={20} />

                                </>

                            )}

                        </button>

                    </form>


                    <div className="spi-login-security">

                        <ShieldCheck size={17} />

                        <span>

                            Authorized personnel only

                        </span>

                    </div>

                </motion.div>


                <footer className="spi-login-footer">

                    © {new Date().getFullYear()} Sujal Play Industries

                </footer>

            </section>

        </main>

    );

}
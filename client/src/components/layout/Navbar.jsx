
import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import EnquiryIndicator from "../common/EnquiryIndicator";

const navItems = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "Projects", path: "/projects" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
    { name: "Gallery", path: "/gallery" }
];

function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header className="fixed top-0 left-0 w-full z-50 px-3 sm:px-5">

            <nav className="
                max-w-7xl mx-auto
                mt-3 sm:mt-4 xl:mt-5
                px-4 sm:px-6 xl:px-8
                py-3 xl:py-4
                rounded-xl xl:rounded-2xl
                bg-white/80 backdrop-blur-xl
                border border-white/20 shadow-xl
            ">

                <div className="flex justify-between items-center gap-3">

                    {/* Logo */}

                    <Link
                        to="/"
                        onClick={() => setMenuOpen(false)}
                        className="
                            shrink-0
                            text-2xl xl:text-3xl
                            font-black tracking-wide
                        "
                        aria-label="Sujal Play Industries Home"
                    >
                        <span className="text-red-700">S</span>
                        <span className="text-black">PI</span>
                    </Link>

                    {/* Desktop Navigation */}

                    <ul className="
                        hidden xl:flex
                        items-center gap-5 2xl:gap-10
                    ">
                        {navItems.map((item) => (
                            <li key={item.name}>
                                <NavLink
                                    to={item.path}
                                    end={item.path === "/"}
                                    className={({ isActive }) =>
                                        `relative whitespace-nowrap
                                        text-base 2xl:text-lg
                                        font-medium pb-2
                                        transition-colors duration-300
                                        ${isActive
                                            ? "text-red-700"
                                            : "text-gray-700 hover:text-red-700"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            {item.name}

                                            <span
                                                className={`
                                                    absolute left-0 bottom-0
                                                    h-[2px] bg-red-700
                                                    transition-all duration-300
                                                    ${isActive ? "w-full" : "w-0"}
                                                `}
                                            />
                                        </>
                                    )}
                                </NavLink>
                            </li>
                        ))}
                    </ul>

                    {/* Action Buttons */}

                    <div className="flex items-center gap-2 sm:gap-4 shrink-0">

                        <button
                            type="button"
                            className="
                                hidden xl:block
                                whitespace-nowrap
                                px-4 2xl:px-6 py-3
                                rounded-full border border-red-700
                                text-red-700
                                hover:bg-red-700 hover:text-white
                                transition-colors duration-300
                            "
                        >
                            Company Profile
                        </button>

                        <button
                            type="button"
                            className="
                                bg-red-700 text-white
                                whitespace-nowrap
                                px-3 sm:px-5 2xl:px-7
                                py-2.5 sm:py-3
                                rounded-full
                                text-xs sm:text-sm xl:text-base
                                font-semibold shadow-lg
                                hover:bg-red-800
                                transition-colors duration-300
                            "
                        >
                            <span className="hidden sm:inline">
                                Get Free Quote
                            </span>

                            <span className="sm:hidden">
                                Get Quote
                            </span>
                        </button>

                        {/* Mobile Menu Button */}

                        <button
                            type="button"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label={menuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={menuOpen}
                            aria-controls="mobile-navigation"
                            className="
                                xl:hidden
                                flex items-center justify-center
                                w-11 h-11
                                rounded-lg
                                text-gray-800
                                hover:bg-gray-200
                                transition-colors
                            "
                        >
                            {menuOpen ? (
                                <X size={25} />
                            ) : (
                                <Menu size={25} />
                            )}
                        </button>

                    </div>

                </div>

                {/* Mobile and Tablet Navigation */}

                {menuOpen && (
                    <div
                        id="mobile-navigation"
                        className="
                            xl:hidden
                            mt-4 pt-4
                            border-t border-gray-300
                            max-h-[65dvh] overflow-y-auto
                        "
                    >

                        <ul className="flex flex-col gap-1">

                            {navItems.map((item) => (
                                <li key={item.name}>

                                    <NavLink
                                        to={item.path}
                                        end={item.path === "/"}
                                        onClick={() => setMenuOpen(false)}
                                        className={({ isActive }) =>
                                            `block px-4 py-3
                                            rounded-lg font-medium
                                            transition-colors
                                            ${isActive
                                                ? "bg-red-100 text-red-700"
                                                : "text-gray-700 hover:bg-gray-100"
                                            }`
                                        }
                                    >
                                        {item.name}
                                    </NavLink>

                                </li>
                            ))}

                        </ul>

                        <button
                            type="button"
                            className="
                                w-full mt-4 px-6 py-3
                                rounded-full border border-red-700
                                text-red-700 font-medium
                                hover:bg-red-700 hover:text-white
                                transition-colors
                            "
                        >
                            Company Profile
                        </button>
                        <EnquiryIndicator />

                    </div>
                )}

            </nav>

        </header>
    );
}

export default Navbar;

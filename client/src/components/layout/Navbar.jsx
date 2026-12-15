import { NavLink } from "react-router-dom";

const navItems = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "Projects", path: "/projects" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
    { name: "Gallery", path: "/gallery" }
];

function Navbar() {
    return (
        <header className="fixed top-0 left-0 w-full z-50">
            <nav className="max-w-7xl mx-auto mt-5 px-8 py-4 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/20 shadow-xl">

                <div className="flex justify-between items-center">

                    {/* Logo */}

                    <div>
                        <h1 className="text-3xl font-black tracking-wide cursor-pointer">
                            <span className="text-red-700">S</span>
                            <span className="text-black">PI</span>
                        </h1>
                    </div>

                    {/* Navigation */}

                    <ul className="hidden lg:flex items-center gap-10">

                        {navItems.map((item) => (

                            <li key={item.name}>

                                <NavLink
                                    to={item.path}
                                    className={({ isActive }) =>
                                        `relative text-lg font-medium pb-2 transition-all duration-300 ${isActive
                                            ? "text-red-700"
                                            : "text-gray-700 hover:text-red-700"
                                        }`
                                    }
                                >
                                    {({ isActive }) => (
                                        <>
                                            {item.name}

                                            <span
                                                className={`absolute left-0 bottom-0 h-[2px] bg-red-700 transition-all duration-300 ${isActive ? "w-full" : "w-0"
                                                    }`}
                                            ></span>
                                        </>
                                    )}
                                </NavLink>

                            </li>

                        ))}

                    </ul>

                    {/* Buttons */}

                    <div className="flex items-center gap-4">

                        <button
                            className="hidden lg:block px-6 py-3 rounded-full border border-red-700 text-red-700 hover:bg-red-700 hover:text-white hover:scale-105 transition-all duration-300"
                        >
                            Company Profile
                        </button>

                        <button
                            className="bg-red-700 text-white px-7 py-3 rounded-full hover:bg-red-800 hover:scale-105 transition-all duration-300 font-semibold shadow-lg"
                        >
                            Get Free Quote
                        </button>

                    </div>

                </div>

            </nav>
        </header>
    );
}

export default Navbar;
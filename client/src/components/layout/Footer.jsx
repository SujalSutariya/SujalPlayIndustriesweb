function Footer() {
    return (
        <footer className="bg-black text-gray-300">

            <div className="max-w-7xl mx-auto px-6 py-20">

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">

                    {/* Company */}

                    <div>

                        <h2 className="text-3xl font-black text-white">
                            Sujal Play
                        </h2>

                        <p className="mt-6 leading-7">
                            Manufacturing premium playground,
                            outdoor fitness and recreational
                            equipment for schools, parks,
                            industries and communities.
                        </p>

                    </div>

                    {/* Quick Links */}

                    <div>

                        <h3 className="text-xl font-bold text-white mb-6">
                            Quick Links
                        </h3>

                        <ul className="space-y-4">

                            <li className="hover:text-red-500 cursor-pointer">Home</li>

                            <li className="hover:text-red-500 cursor-pointer">Products</li>

                            <li className="hover:text-red-500 cursor-pointer">Projects</li>

                            <li className="hover:text-red-500 cursor-pointer">About</li>

                            <li className="hover:text-red-500 cursor-pointer">Contact</li>

                        </ul>

                    </div>

                    {/* Products */}

                    <div>

                        <h3 className="text-xl font-bold text-white mb-6">
                            Products
                        </h3>

                        <ul className="space-y-4">

                            <li>Playground Equipment</li>

                            <li>Outdoor Fitness</li>

                            <li>Indoor Play</li>

                            <li>Adventure Play</li>

                            <li>Sports Equipment</li>

                        </ul>

                    </div>

                    {/* Contact */}

                    <div>

                        <h3 className="text-xl font-bold text-white mb-6">
                            Contact
                        </h3>

                        <div className="space-y-4">

                            <p>Bharuch, Gujarat, India</p>

                            <p>+91 XXXXX XXXXX</p>

                            <p>info@sujalplay.com</p>

                            <p>www.sujalplay.com</p>

                        </div>

                    </div>

                </div>

                <div className="border-t border-gray-800 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center">

                    <p>
                        © 2026 Sujal Play Industries. All Rights Reserved.
                    </p>

                    <div className="flex gap-6 mt-6 md:mt-0">

                        <span className="hover:text-red-500 cursor-pointer">
                            Instagram
                        </span>

                        <span className="hover:text-red-500 cursor-pointer">
                            LinkedIn
                        </span>

                        <span className="hover:text-red-500 cursor-pointer">
                            Facebook
                        </span>

                    </div>

                </div>

            </div>

        </footer>
    );
}

export default Footer;
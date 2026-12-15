const features = [
    {
        title: "Premium Quality Materials",
        description:
            "Manufactured using high-grade galvanized pipes, premium paints and durable components for long-lasting performance.",
    },
    {
        title: "Child Safety First",
        description:
            "Smooth finishing, rounded edges and safety-focused designs to provide a secure play environment.",
    },
    {
        title: "Customized Solutions",
        description:
            "Playground designs tailored according to available space, age group and customer requirements.",
    },
    {
        title: "Professional Installation",
        description:
            "Our experienced team ensures safe and accurate installation across India.",
    },
    {
        title: "Trusted Manufacturing",
        description:
            "Serving schools, industries, parks, government organizations and residential communities.",
    },
    {
        title: "After Sales Support",
        description:
            "Dedicated customer support with maintenance guidance and warranty assistance.",
    },
];

function WhyChoose() {
    return (
        <section className="py-28 bg-white">
            <div className="max-w-7xl mx-auto px-6">

                <div className="text-center">

                    <p className="uppercase tracking-[5px] text-red-700 font-semibold">
                        Why Choose Us
                    </p>

                    <h2 className="text-5xl font-black mt-5">
                        Why Sujal Play Industries?
                    </h2>

                    <p className="text-gray-600 mt-6 max-w-3xl mx-auto">
                        We focus on safety, quality and innovation to create
                        playgrounds that inspire children while meeting the
                        expectations of schools, industries and communities.
                    </p>

                </div>

                <div className="grid lg:grid-cols-2 gap-10 mt-20">

                    {features.map((item, index) => (

                        <div
                            key={index}
                            className="bg-gray-50 rounded-3xl p-8 shadow hover:shadow-xl transition duration-300"
                        >

                            <div className="w-14 h-14 rounded-full bg-red-700 text-white flex items-center justify-center text-xl font-bold">

                                {index + 1}

                            </div>

                            <h3 className="text-2xl font-bold mt-6">

                                {item.title}

                            </h3>

                            <p className="mt-4 text-gray-600 leading-7">

                                {item.description}

                            </p>

                        </div>

                    ))}

                </div>

            </div>
        </section>
    );
}

export default WhyChoose;
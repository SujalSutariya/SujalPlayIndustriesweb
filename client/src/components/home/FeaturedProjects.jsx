const projects = [
  {
    location: "School Playground",
    city: "Bharuch, Gujarat",
  },
  {
    location: "Public Garden",
    city: "Vadodara, Gujarat",
  },
  {
    location: "Residential Township",
    city: "Surat, Gujarat",
  },
];

function FeaturedProjects() {
  return (
    <section className="py-28 bg-[#fafafa]">
      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center">

          <p className="uppercase tracking-[5px] text-red-700 font-semibold">
            Our Projects
          </p>

          <h2 className="text-5xl font-black mt-5">
            Creating Happy Spaces Across India
          </h2>

        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-20">

          {projects.map((project, index) => (

            <div
              key={index}
              className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition"
            >

              <div className="h-64 bg-red-100 flex items-center justify-center">

                <span className="text-6xl">📷</span>

              </div>

              <div className="p-8">

                <h3 className="text-2xl font-bold">

                  {project.location}

                </h3>

                <p className="mt-3 text-gray-600">

                  {project.city}

                </p>

                <button className="mt-6 text-red-700 font-semibold">

                  View Project →

                </button>

              </div>

            </div>

          ))}

        </div>

      </div>
    </section>
  );
}

export default FeaturedProjects;
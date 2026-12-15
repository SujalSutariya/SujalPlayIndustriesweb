function About() {
  return (
    <section className="py-28 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">

        <div className="grid lg:grid-cols-2 gap-19 items-center">

          {/* Left Side */}

          <div className="relative"> 

            <div className="w-full h-[550px] rounded-3xl bg-red-50 border-2 border-dashed border-red-300 flex items-center justify-center">

              <div className="text-center">

                <h2 className="text-3xl font-bold text-red-700">
                  Factory Image
                </h2>

                <p className="text-gray-500 mt-3">
                  Manufacturing Facility
                  <br />
                  Image Placeholder
                </p>

              </div>

            </div>

          </div>

          {/* Right Side */}

          <div>

            <span className="uppercase tracking-[6px] text-red-700 font-semibold">
              About Sujal Play Industries
            </span>

            <h2 className="text-5xl font-black mt-6 leading-tight text-gray-900">

              Building Safe &
              <span className="block text-red-700">
                Happy Play Spaces
              </span>

            </h2>

            <p className="mt-8 text-gray-600 leading-8 text-lg">

              At Sujal Play Industries, we believe every child deserves
              a safe, joyful and inspiring environment to play, learn
              and grow. Our mission is to design and manufacture
              premium playground and outdoor fitness equipment that
              combines innovation, durability and safety.

            </p>

            <p className="mt-6 text-gray-600 leading-8 text-lg">

              From schools and public parks to residential communities
              and corporate campuses, we have successfully delivered
              playground solutions that create lasting memories and
              encourage healthy childhood development.

            </p>

            <div className="mt-10">

              <button className="bg-red-700 hover:bg-red-800 text-white px-8 py-4 rounded-full font-semibold transition">

                Learn More

              </button>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

export default About;
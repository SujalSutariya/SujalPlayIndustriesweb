function ContactCTA() {
  return (
    <section className="py-28 bg-[#111111] text-white">
      <div className="max-w-6xl mx-auto px-6 text-center">

        <p className="uppercase tracking-[5px] text-red-500 font-semibold">
          Let's Build Together
        </p>

        <h2 className="text-5xl lg:text-6xl font-black mt-6 leading-tight">
          Ready to Build Your
          <br />
          Next Playground?
        </h2>

        <p className="max-w-3xl mx-auto mt-8 text-gray-300 text-lg leading-8">
          Whether you're planning a school playground,
          public park, residential township or corporate recreation area,
          our team is ready to help you create a safe and inspiring play space.
        </p>

        <div className="flex flex-wrap justify-center gap-6 mt-12">

          <button className="bg-red-700 hover:bg-red-800 text-white px-8 py-4 rounded-full font-semibold transition duration-300">
            Get Free Quote
          </button>

          <button className="border-2 border-white hover:bg-white hover:text-black px-8 py-4 rounded-full font-semibold transition duration-300">
            Contact Us
          </button>

        </div>

      </div>
    </section>
  );
}

export default ContactCTA;
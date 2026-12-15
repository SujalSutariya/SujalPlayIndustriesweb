const process = [
  {
    step: "01",
    title: "Design & Planning",
    desc: "Understanding customer requirements and creating safe, innovative playground concepts.",
  },
  {
    step: "02",
    title: "Material Selection",
    desc: "Using premium galvanized steel, high-quality paints and durable accessories.",
  },
  {
    step: "03",
    title: "Precision Manufacturing",
    desc: "Every product is manufactured with advanced machinery and skilled craftsmanship.",
  },
  {
    step: "04",
    title: "Quality Inspection",
    desc: "Every product undergoes strict quality and safety inspections before dispatch.",
  },
  {
    step: "05",
    title: "Installation",
    desc: "Professional installation ensures safety, durability and customer satisfaction.",
  },
  {
    step: "06",
    title: "Happy Customers",
    desc: "Creating playgrounds where children can learn, play and grow safely.",
  },
];

function Manufacturing() {
  return (
    <section className="py-28 bg-[#111111] text-white">

      <div className="max-w-6xl mx-auto px-6">

        <p className="uppercase tracking-[5px] text-red-500 text-center font-semibold">
          Manufacturing Process
        </p>

        <h2 className="text-5xl font-black text-center mt-5">
          From Idea to Installation
        </h2>

        <div className="mt-20 space-y-10">

          {process.map((item) => (

            <div
              key={item.step}
              className="flex gap-8 items-start border-b border-gray-700 pb-8"
            >

              <div className="text-5xl font-black text-red-600">

                {item.step}

              </div>

              <div>

                <h3 className="text-2xl font-bold">

                  {item.title}

                </h3>

                <p className="text-gray-400 mt-3 leading-7">

                  {item.desc}

                </p>

              </div>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}

export default Manufacturing;
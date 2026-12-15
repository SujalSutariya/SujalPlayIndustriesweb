function FilterBar() {
  return (
    <section className="pb-8">
      <div className="max-w-7xl mx-auto px-6 flex gap-4 flex-wrap">

        <button className="bg-red-700 text-white px-5 py-2 rounded-full">
          All
        </button>

        <button className="border px-5 py-2 rounded-full">
          Outdoor
        </button>

        <button className="border px-5 py-2 rounded-full">
          Indoor
        </button>

        <button className="border px-5 py-2 rounded-full">
          Fitness
        </button>

      </div>
    </section>
  );
}

export default FilterBar;
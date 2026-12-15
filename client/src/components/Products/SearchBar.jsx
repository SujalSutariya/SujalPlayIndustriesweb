function SearchBar() {
  return (
    <section className="py-10">
      <div className="max-w-7xl mx-auto px-6">

        <input
          type="text"
          placeholder="Search products..."
          className="w-full border border-gray-300 rounded-xl px-6 py-4 focus:outline-none focus:ring-2 focus:ring-red-600"
        />

      </div>
    </section>
  );
}

export default SearchBar;
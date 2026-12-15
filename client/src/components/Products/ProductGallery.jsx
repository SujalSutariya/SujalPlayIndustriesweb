function ProductGallery() {
  return (
    <div>

      <div className="rounded-3xl bg-gray-200 h-[600px] flex items-center justify-center">

        Main Product Image

      </div>

      <div className="grid grid-cols-4 gap-4 mt-6">

        {[1,2,3,4].map((item)=>(

          <div
            key={item}
            className="h-28 rounded-xl bg-gray-200"
          ></div>

        ))}

      </div>

    </div>
  );
}

export default ProductGallery;
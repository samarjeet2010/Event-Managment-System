const Loader = ({ small }) => (
  <div className={`flex justify-center items-center ${small ? "py-4" : "py-20"}`}>
    <div
      className={`animate-spin rounded-full border-4 border-primary-100 border-t-primary-600 ${
        small ? "h-6 w-6" : "h-12 w-12"
      }`}
    ></div>
  </div>
);

export default Loader;

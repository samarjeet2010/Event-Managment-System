const Footer = () => {
  return (
    <footer className="bg-white border-t mt-16">
      <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} EventHub — Built with React, Node.js & MongoDB
      </div>
    </footer>
  );
};

export default Footer;

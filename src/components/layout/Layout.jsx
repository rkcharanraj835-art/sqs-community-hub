import Navbar from "./Navbar";
import Footer from "./Footer";

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#080b12] text-white overflow-x-hidden">
      <Navbar />

      <main>
        {children}
      </main>

      <Footer />
    </div>
  );
}

export default Layout;

import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WarningBanner from "../common/WarningBanner";
import FooterDisclaimer from "../common/FooterDisclaimer";

function Layout() {
  return (
    <div className="min-h-screen bg-[#f5f7ff] text-slate-900">
      <WarningBanner />
      <Navbar />
      <main className="pt-20">
        <Outlet />
      </main>
      <FooterDisclaimer />
      <Footer />
    </div>
  );
}

export default Layout;

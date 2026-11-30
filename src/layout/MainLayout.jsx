
import { Outlet } from "react-router-dom";
import { useEffect } from "react";

import Navbar from "./Navbar";
import Footer from "./Footer";
import CursorGlow from "../components/CursorGlow";
import BackToTop from "../components/BackToTop";

function MainLayout() {
  // Restore the public-site tab title in case the admin area changed it
  // during the same browser session (SPA navigation doesn't reload index.html).
  useEffect(() => {
    document.title = "S-DevWorks";
  }, []);

  return (
    <>
      <CursorGlow />

      <Navbar />

      <Outlet />

      <Footer />

      <BackToTop />
    </>
  );
}

export default MainLayout;

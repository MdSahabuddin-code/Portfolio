
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Footer from "./Footer";
import CursorGlow from "../components/CursorGlow";
import BackToTop from "../components/BackToTop";

function MainLayout() {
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

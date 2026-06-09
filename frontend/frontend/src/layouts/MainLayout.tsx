import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./SideBar";
import Footer from "./Footer";

const MainLayout = () => {
    const location = useLocation();
    const isLoginPage = location.pathname.includes("login");

    // ✅ LOGIN PAGE (no layout)
    if (isLoginPage) {
        return <Outlet />;
    }

    // ✅ FULL APP LAYOUT
    return (
        <>
            <div id="main-wrapper">
                <Sidebar />

                <div className="page-wrapper">
                    <Header />

                    <div className="body-wrapper">
                        {/* ✅ ROUTED PAGES */}
                        <Outlet />

                        <Footer />
                    </div>
                </div>
            </div>

            <div className="dark-transparent sidebarToggler" />
        </>
    );
};

export default MainLayout;
import React, { ReactNode } from "react";
import { useLocation } from "react-router-dom";
// import Footer from "./Footer";
import Header from "./Header";
import Sidebar from "./SideBar";
import Footer from "./Footer";
// import Sidebar from "./Sidebar";

interface MainLayoutProps {
    children: ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {

    const usePathname = () => {
        const location = useLocation();
        return location.pathname;
    };

    return (
        <>
            {!usePathname().includes("login") ?
                <>
                    <div id="main-wrapper">
                        <Sidebar />
                        <div className="page-wrapper">
                            <Header />
                            <div className="body-wrapper">
                                {children}
                                <Footer />
                            </div>
                        </div>
                    </div>
                    <div className="dark-transparent sidebarToggler"></div>
                </>
                :
                <>
                    {children}
                </>
            }

        </>
    )
}

export default MainLayout;
import { useAppDispatch, useAppSelector } from "../../src/app/hooks";
import { selectAuthUser, logout } from "../features/auth/authSlice";
import { signout } from "../features/User/userSlice";
import { logout as apiLogout } from "../features/auth/authApi";
// import { selectAuthUser, signout } from "../../features/user/userSlice";

const Header: React.FC = () => {
    const dispatch = useAppDispatch();
    const authUser = useAppSelector(selectAuthUser);


    const signOut_ = () => {
        apiLogout();        // ✅ supprime le token (Authorization)
        dispatch(logout()); // ✅ reset Redux + localStorage
        window.location.href = "/login"; // optionnel
    };


    const displayMode = () => {
        if (window.innerWidth <= 1280) {
            document.getElementById('body')?.setAttribute('data-sidebartype', 'full');
            document.getElementById('main-wrapper')?.classList.add('show-sidebar');
        }

    }

    return (
        <>
            <header className="topbar">
                <div className="with-vertical">
                    {/* Start Vertical Layout Header */}
                    <nav className="navbar navbar-expand-lg p-0">
                        <ul className="navbar-nav">
                            <li className="nav-item nav-icon-hover-bg rounded-circle ms-n2">
                                <a
                                    className="nav-link sidebartoggler"
                                    id="headerCollapse"
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        displayMode();
                                    }}
                                >
                                    <i className="ti ti-menu-2"></i>
                                </a>
                            </li>
                        </ul>
                        <a className="navbar-toggler nav-icon-hover-bg rounded-circle p-0 mx-0 border-0" href="javascript:void(0)" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
                            <i className="ti ti-dots fs-7"></i>
                        </a>
                        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
                            <div className="d-flex align-items-center justify-content-between">
                                <ul className="navbar-nav flex-row ms-auto align-items-center justify-content-center">
                                    {/* start profile Dropdown */}
                                    <li className="nav-item dropdown">
                                        <a className="nav-link pe-0" href="javascript:void(0)" id="drop1" aria-expanded="false">
                                            <div className="d-flex align-items-center">
                                                <div className="user-profile-img">
                                                    <img src="/assets/images/profile/user-1.jpg" className="rounded-circle" width="35" height="35" alt="flexy-img" />
                                                </div>
                                            </div>
                                        </a>
                                        <div className="dropdown-menu content-dd dropdown-menu-end dropdown-menu-animate-up" aria-labelledby="drop1">
                                            <div className="profile-dropdown position-relative" data-simplebar>
                                                <div className="d-flex align-items-center py-9 mx-7 border-bottom">
                                                    <img src="/assets/images/profile/user-1.jpg" className="rounded-circle" width="80" height="80" alt="flexy-img" />
                                                    <div className="ms-3">
                                                        <h5 className="mb-1 fs-4">
                                                            {authUser?.firstName} {authUser?.lastName}
                                                            {/* Hello, User */}
                                                        </h5>
                                                        <span className="mb-1 d-block">
                                                            {authUser?.roles![0]?.name!}
                                                            {/* Administrateur */}
                                                        </span>
                                                        <p className="mb-0 d-flex align-items-center gap-2">
                                                            <i className="ti ti-mail fs-4"></i>
                                                            {authUser?.email}
                                                            {/* info@siratanga.com */}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="message-body"></div>
                                                <div className="d-grid py-4 px-7 pt-8">
                                                    <button className="btn btn-outline-primary" onClick={signOut_}>
                                                        Se déconnecter
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </li>
                                    {/* end profile Dropdown */}
                                </ul>
                            </div>
                        </div>
                    </nav>
                </div>
            </header>
        </>
    );
};

export default Header;

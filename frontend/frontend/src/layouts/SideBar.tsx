// import React, { useState, useEffect } from 'react';
// import { useLocation, NavLink } from 'react-router-dom';

// const Sidebar: React.FC = () => {
//     const location = useLocation();
//     const [isMobile, setIsMobile] = useState(false);

//     useEffect(() => {
//         activeSingleNav(getActiveNavIdFromUrl(location.pathname));
//     }, [location]);

//     const getActiveNavIdFromUrl = (pathname: string): string => {
//         if (pathname === "/") return "dashboard";
//         const mapping: Record<string, string> = {
//             dashboard: "dashboard",
//             robots: "robots",
//             missions: "missions",
//             navigation: "navigation",
//             alerts: "alerts",
//             simulation: "simulation",
//             analytics: "analytics",
//             energy: "energy",
//             maintenance: "maintenance",
//             reports: "reports",
//             settings: "settings",
//         };
//         return Object.entries(mapping).find(([key]) => pathname.includes(key))?.[1] ?? "dashboard";
//     };

//     const displayMode = () => {
//         if (window.innerWidth <= 1280) {
//             document.getElementById("body")?.setAttribute("data-sidebartype", "full");
//             document.getElementById("main-wrapper")?.classList.remove("show-sidebar");
//         }
//     };

//     const getSelectedCollapseNav = (nav: string): string => {
//         if (["robots", "maintenance"].includes(nav)) return "robots-group";
//         if (["missions", "reports"].includes(nav)) return "missions-group";
//         if (["alerts", "analytics"].includes(nav)) return "monitoring-group";
//         if (["navigation", "simulation"].includes(nav)) return "navigation-group";
//         return "";
//     };

//     // Navigation items for Sira Tanga system
//     const navItems = [
//         {
//             id: 'dashboard',
//             label: 'Tableau de Bord',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
//                 </svg>
//             ),
//             path: '/dashboard'
//         },
//         {
//             id: 'robots',
//             label: 'Robots',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M19 2H5C3.346 2 2 3.346 2 5v14c0 1.654 1.346 3 3 3h14c1.654 0 3-1.346 3-3V5c0-1.654-1.346-3-3-3zm1 17c0 .551-.449 1-1 1H5c-.551 0-1-.449-1-1V5c0-.551.449-1 1-1h14c.551 0 1 .449 1 1v14z" />
//                     <path fill="currentColor" d="M8 7a2 2 0 1 0 0 4a2 2 0 0 0 0-4zm8 0a2 2 0 1 0 0 4a2 2 0 0 0 0-4zm-8 10h8v-2H8v2z" />
//                 </svg>
//             ),
//             path: '/robots'
//         },
//         {
//             id: 'missions',
//             label: 'Missions',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
//                 </svg>
//             ),
//             path: '/missions'
//         },
//         {
//             id: 'navigation',
//             label: 'Navigation',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5a2.5 2.5 0 0 1 0 5z" />
//                 </svg>
//             ),
//             path: '/navigation'
//         },
//         {
//             id: 'alerts',
//             label: 'Alertes',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
//                 </svg>
//             ),
//             path: '/alerts',
//             badge: 3
//         },
//         {
//             id: 'simulation',
//             label: 'Simulation',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1l3.5 1v-.5L13 19v-5.5l8 2.5z" />
//                 </svg>
//             ),
//             path: '/simulation'
//         },
//         {
//             id: 'analytics',
//             label: 'Analytique',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M16 11V3H8v6H2v12h20V11h-6zm-6-6h4v14h-4V5zm-6 6h4v8H4v-8zm16 8h-4v-6h4v6z" />
//                 </svg>
//             ),
//             path: '/analytics'
//         },
//         {
//             id: 'energy',
//             label: 'Énergie',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M11 21h-1l1-7H6.74S10.42 7.54 13 3h1l-1 7h4.28L11 21z" />
//                 </svg>
//             ),
//             path: '/energy'
//         },
//         {
//             id: 'maintenance',
//             label: 'Maintenance',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="m19.78 22.61l-3.63-3.63A7.874 7.874 0 0 1 12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8s8 3.58 8 8c0 1.57-.46 3.03-1.24 4.28l3.63 3.63l-1.41 1.41zM14 12c0-1.1-.9-2-2-2s-2 .9-2 2s.9 2 2 2s2-.9 2-2z" />
//                 </svg>
//             ),
//             path: '/maintenance'
//         },
//         {
//             id: 'reports',
//             label: 'Rapports',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z" />
//                 </svg>
//             ),
//             path: '/reports'
//         },
//         {
//             id: 'settings',
//             label: 'Paramètres',
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" className="mr-2">
//                     <path fill="currentColor" d="M19.14 12.94c.04-.3.06-.61.06-.94c0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6s3.6 1.62 3.6 3.6s-1.62 3.6-3.6 3.6z" />
//                 </svg>
//             ),
//             path: '/settings'
//         }
//     ];
//     const activeSingleNav = (itemId: string) => {
//         disableSingleNavs();
//         document.getElementById(itemId)?.classList.add("active");

//         const collapseNav = getSelectedCollapseNav(itemId);
//         if (collapseNav) {
//             const parent = document.getElementById(collapseNav);
//             const children = document.getElementById(`${collapseNav}-children`);
//             parent?.classList.add("menu-collapse-item-active");
//             parent?.querySelector("a")?.classList.add("active");
//             if (children) {
//                 children.style.display = "block";
//                 children.classList.add("in");
//             }
//             const chevron = parent?.querySelector(".chevron-icon");
//             chevron?.classList.add("chevron-rotated");
//         }
//     };

//     const disableSingleNavs = () => {
//         Array.from(document.getElementsByClassName("sidebar-link")).forEach((el) =>
//             el.classList.remove("active")
//         );
//     };

//     const disableCollapseNavs = () => {
//         Array.from(document.getElementsByClassName("menu-collapse")).forEach((el) => {
//             el.classList.remove("menu-collapse-item-active");
//             el.querySelector("a")?.classList.remove("active");
//             const uls = el.children;
//             if (uls[1]) {
//                 uls[1].setAttribute("style", "display: none");
//                 uls[1].classList.remove("in");
//             }
//             const chevron = el.querySelector(".chevron-icon");
//             chevron?.classList.remove("chevron-rotated");
//         });
//     };

//     const toggleCollapse = (id: string) => {
//         disableCollapseNavs();

//         const collapseItem = document.getElementById(id);
//         const children = document.getElementById(`${id}-children`);
//         const chevron = collapseItem?.querySelector(".chevron-icon");
//         const link = collapseItem?.querySelector("a");
//         if (!collapseItem || !children || !link) return;

//         collapseItem.classList.add("menu-collapse-item-active");
//         link.classList.add("active");
//         children.style.display = "block";
//         children.classList.add("in");
//         chevron?.classList.add("chevron-rotated");
//     };

//     const renderSubItem = (id: string, href: string, label: string, badge?: number) => (
//         <li className="sidebar-item submenu-indent">
//             <a id={id} className="sidebar-link" href={href} aria-expanded="false">
//                 <span className="hide-menu">{label}</span>
//                 {badge && badge > 0 && (
//                     <span className="sidebar-badge">{badge}</span>
//                 )}
//             </a>
//         </li>
//     );

//     // const activeNavId = getActiveNavId();

//     // Navigation items organized by groups
//     const navigationGroups = [
//         {
//             id: "dashboard",
//             label: "Tableau de Bord",
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
//                     <path d="M4 13h6a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1zm-1 7a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v4zm10 0a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v7zm1-10h6a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1z" />
//                 </svg>
//             ),
//             type: "single" as const,
//             path: "/dashboard"
//         },
//         {
//             id: "robots-group",
//             label: "Robots",
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
//                     <path d="M20 9V7c0-1.1-.9-2-2-2h-3c0-1.66-1.34-3-3-3S9 3.34 9 5H6c-1.1 0-2 .9-2 2v2c-1.66 0-3 1.34-3 3s1.34 3 3 3v4c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4c1.66 0 3-1.34 3-3s-1.34-3-3-3zM7.5 11.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S9.83 13 9 13s-1.5-.67-1.5-1.5zM16 17H8v-2h8v2zm-1-4c-.83 0-1.5-.67-1.5-1.5S14.17 10 15 10s1.5.67 1.5 1.5S15.83 13 15 13z" />
//                 </svg>
//             ),
//             type: "group" as const,
//             items: [
//                 { id: "robots", label: "Liste des Robots", path: "/robots" },
//                 { id: "robot-control", label: "Contrôle", path: "/robots/control" },
//                 { id: "maintenance", label: "Maintenance", path: "/robots/maintenance" },
//                 { id: "robot-status", label: "Statut", path: "/robots/status", badge: 2 },
//             ]
//         },
//         {
//             id: "missions-group",
//             label: "Missions",
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
//                     <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5l1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
//                 </svg>
//             ),
//             type: "group" as const,
//             items: [
//                 { id: "missions", label: "Missions Actives", path: "/missions", badge: 3 },
//                 { id: "mission-planning", label: "Planification", path: "/missions/planning" },
//                 { id: "mission-history", label: "Historique", path: "/missions/history" },
//                 { id: "reports", label: "Rapports", path: "/reports" },
//             ]
//         },
//         {
//             id: "navigation-group",
//             label: "Navigation",
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
//                     <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5a2.5 2.5 0 0 1 0 5z" />
//                 </svg>
//             ),
//             type: "group" as const,
//             items: [
//                 { id: "navigation", label: "Carte en Direct", path: "/navigation" },
//                 { id: "route-planning", label: "Planification", path: "/navigation/planning" },
//                 { id: "simulation", label: "Simulation", path: "/simulation" },
//                 { id: "obstacle-detection", label: "Détection", path: "/navigation/detection" },
//             ]
//         },
//         {
//             id: "monitoring-group",
//             label: "Surveillance",
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
//                     <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
//                 </svg>
//             ),
//             type: "group" as const,
//             items: [
//                 { id: "alerts", label: "Alertes Actives", path: "/alerts", badge: 5 },
//                 { id: "analytics", label: "Analytique", path: "/analytics" },
//                 { id: "logs", label: "Journal", path: "/monitoring/logs" },
//                 { id: "camera-feeds", label: "Caméras", path: "/monitoring/cameras" },
//             ]
//         },
//         {
//             id: "energy",
//             label: "Énergie",
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
//                     <path d="M11 21h-1l1-7H6.74S10.42 7.54 13 3h1l-1 7h4.28L11 21z" />
//                 </svg>
//             ),
//             type: "single" as const,
//             path: "/energy"
//         },
//         {
//             id: "settings",
//             label: "Paramètres",
//             icon: (
//                 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
//                     <path d="M19.14 12.94c.04-.3.06-.61.06-.94c0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6s3.6 1.62 3.6 3.6s-1.62 3.6-3.6 3.6z" />
//                 </svg>
//             ),
//             type: "single" as const,
//             path: "/settings"
//         }
//     ];


//     return (
//         <aside className="left-sidebar" data-sidebarbg="skin6">
//             {/* Sidebar scroll wrapper */}
//             <div>
//                 <div className="brand-logo d-flex align-items-center justify-content-between my-7">
//                     <a href="/" className="text-nowrap logo-img">
//                         <img src="/assets/images/logos/Logo.png" className="dark-logo" alt="Logo-Dark" />
//                     </a>
//                     <a
//                         href="#"
//                         className="sidebartoggler ms-auto text-decoration-none fs-5 d-block d-xl-none"
//                         onClick={(e) => {
//                             e.preventDefault();
//                             displayMode();
//                         }}
//                     >
//                         <i className="ti ti-x"></i>
//                     </a>
//                 </div>
//                 {/* Sidebar navigation */}
//                 <nav className="sidebar-nav scroll-sidebar" data-simplebar>
//                     <ul id="sidebarnav">


//                         {/* Navigation Items */}
//                         {navigationGroups.map((group) => {
//                             if (group.type === 'single') {
//                                 return (
//                                     <li key={group.id} className="sidebar-item">
//                                         <a id={group.id}
//                                             className={`sidebar-link waves-effect waves-dark ${getActiveNavIdFromUrl(location.pathname) === group.id ? 'active' : ''}`}
//                                             href={group.path}
//                                             aria-expanded="false"
//                                             onClick={(e) => {
//                                                 e.preventDefault();
//                                                 activeSingleNav(group.id);
//                                                 window.location.href = group.path;
//                                             }}>
//                                             <span className="sidebar-icon">{group.icon}</span>
//                                             <span className="hide-menu">{group.label}</span>
//                                         </a>
//                                     </li>
//                                 );
//                             }

//                             // Group with subitems
//                             return (
//                                 <li key={group.id}
//                                     className="sidebar-item menu-collapse"
//                                     id={group.id}>
//                                     <a className="sidebar-link has-arrow"
//                                         href="#"
//                                         aria-expanded="false"
//                                         onClick={(e) => {
//                                             e.preventDefault();
//                                             toggleCollapse(group.id);
//                                         }}>
//                                         <span className="sidebar-icon">{group.icon}</span>
//                                         <span className="hide-menu">{group.label}</span>
//                                         <span className="chevron-icon">
//                                             <i className="ti ti-chevron-right"></i>
//                                         </span>
//                                     </a>
//                                     <ul className="collapse first-level"
//                                         id={`${group.id}-children`}
//                                         style={{ display: 'none' }}>
//                                         {group.items.map((item) => (
//                                             <li key={item.id} className="sidebar-item submenu-indent">
//                                                 <a id={item.id}
//                                                     className={`sidebar-link ${getActiveNavIdFromUrl(location.pathname) === item.id ? 'active' : ''}`}
//                                                     href={item.path}
//                                                     aria-expanded="false"
//                                                     onClick={(e) => {
//                                                         e.preventDefault();
//                                                         activeSingleNav(item.id);
//                                                         window.location.href = item.path;
//                                                     }}>
//                                                     <span className="hide-menu">{item.label}</span>
//                                                     {item.badge && item.badge > 0 && (
//                                                         <span className="sidebar-badge">{item.badge}</span>
//                                                     )}
//                                                 </a>
//                                             </li>
//                                         ))}
//                                     </ul>
//                                 </li>
//                             );
//                         })}

//                         {/* System Status Section */}
//                         <li className="nav-small-cap mt-6">
//                             <i className="ti ti-dots nav-small-cap-icon"></i>
//                             <span className="hide-menu">Statut Système</span>
//                         </li>

//                         <li className="sidebar-item">
//                             <div className="sidebar-link p-3 bg-gray-800 bg-opacity-20 rounded-lg">
//                                 <div className="flex items-center justify-between mb-2">
//                                     <div className="flex items-center">
//                                         <div className="h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
//                                         <span className="text-sm">Système</span>
//                                     </div>
//                                     <span className="text-xs font-bold text-green-400">ACTIF</span>
//                                 </div>
//                                 <div className="flex items-center justify-between">
//                                     <div className="flex items-center">
//                                         <div className="h-2 w-2 rounded-full bg-blue-500 mr-2"></div>
//                                         <span className="text-sm">Robots</span>
//                                     </div>
//                                     <span className="text-xs font-bold text-blue-400">5/8</span>
//                                 </div>
//                             </div>
//                         </li>


//                     </ul>
//                 </nav>
//             </div>


//         </aside>
//     );
// };

// export default Sidebar;

import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { selectAuthUserPermissions } from '../features/User/userSlice';
import { useAppSelector } from '../app/hooks';

const Sidebar: React.FC = () => {
    const location = useLocation();
    const authUserPermissions = useAppSelector(selectAuthUserPermissions);

    const hasPerm = (permName: string) =>
        authUserPermissions.includes(permName);

    useEffect(() => {
        activeSingleNav(getActiveNavIdFromUrl(location.pathname));
    }, [location]);

    const getActiveNavIdFromUrl = (pathname: string): string => {
        if (pathname === "/") return "dashboard";
        const mapping: Record<string, string> = {
            dashboard: "dashboard",
            robots: "robots",
            missions: "missions",
            "map": "map",
            navigation: "navigation",
            alerts: "alerts",
            users: "users",
            permissions: "permissions",
            simulation: "simulation",
            analytics: "analytics",
            energy: "energy",
            maintenance: "maintenance",
            reports: "reports",
            settings: "settings",
        };
        return Object.entries(mapping).find(([key]) => pathname.includes(key))?.[1] ?? "dashboard";
    };

    const displayMode = () => {
        if (window.innerWidth <= 1280) {
            document.getElementById("body")?.setAttribute("data-sidebartype", "full");
            document.getElementById("main-wrapper")?.classList.remove("show-sidebar");
        }
    };

    const getSelectedCollapseNav = (nav: string): string => {
        if (["robots", "maintenance"].includes(nav)) return "robots-group";
        if (["missions", "reports"].includes(nav)) return "missions-group";
        if (["alerts", "analytics"].includes(nav)) return "monitoring-group";
        if (["navigation", "/map"].includes(nav)) return "navigation-group";
        if (["users", "permissions"].includes(nav)) return "user-group";
        return "";
    };

    const activeSingleNav = (itemId: string) => {
        disableCollapseNavs();
        disableSingleNavs();
        document.getElementById(itemId)?.classList.add("active");

        const collapseNav = getSelectedCollapseNav(itemId);
        if (collapseNav) {
            const parent = document.getElementById(collapseNav);
            const children = document.getElementById(`${collapseNav}-children`);
            parent?.classList.add("menu-collapse-item-active");
            parent?.querySelector("a")?.classList.add("active");
            if (children) {
                children.style.display = "block";
                children.classList.add("in");
            }
            const chevron = parent?.querySelector(".chevron-icon");
            chevron?.classList.add("chevron-rotated");
        }
    };

    const disableSingleNavs = () => {
        Array.from(document.getElementsByClassName("sidebar-link")).forEach((el) =>
            el.classList.remove("active")
        );
    };

    const disableCollapseNavs = () => {
        Array.from(document.getElementsByClassName("menu-collapse")).forEach((el) => {
            el.classList.remove("menu-collapse-item-active");
            el.querySelector("a")?.classList.remove("active");
            const uls = el.children;
            if (uls[1]) {
                uls[1].setAttribute("style", "display: none");
                uls[1].classList.remove("in");
            }
            const chevron = el.querySelector(".chevron-icon");
            chevron?.classList.remove("chevron-rotated");
        });
    };

    const toggleCollapse = (id: string) => {
        disableCollapseNavs();

        const collapseItem = document.getElementById(id);
        const children = document.getElementById(`${id}-children`);
        const chevron = collapseItem?.querySelector(".chevron-icon");
        const link = collapseItem?.querySelector("a");
        if (!collapseItem || !children || !link) return;

        collapseItem.classList.add("menu-collapse-item-active");
        link.classList.add("active");
        children.style.display = "block";
        children.classList.add("in");
        chevron?.classList.add("chevron-rotated");
    };

    const renderSubItem = (id: string, href: string, label: string, badge?: number) => (
        <li className="sidebar-item submenu-indent">
            <a id={id} className="sidebar-link" href={href} aria-expanded="false">
                <span className="hide-menu">{label}</span>
                {badge && badge > 0 && (
                    <span className="sidebar-badge">{badge}</span>
                )}
            </a>
        </li>
    );


    // const hasPerm = (permName: string) =>
    //     authUserPermissions?.some(
    //         (p: any) => p.name === permName
    //     );

    return (
        <aside className="left-sidebar with-vertical">
            <div>
                <div className="brand-logo d-flex align-items-center justify-content-between my-7">
                    <a href="/" className="text-nowrap logo-img">
                        <img src="/assets/images/logos/Logo.png" className="dark-logo" alt="Logo-Dark" />
                    </a>
                    <a
                        href="#"
                        className="sidebartoggler ms-auto text-decoration-none fs-5 d-block d-xl-none"
                        onClick={(e) => {
                            e.preventDefault();
                            displayMode();
                        }}
                    >
                        <i className="ti ti-x"></i>
                    </a>
                </div>

                <nav className="sidebar-nav scroll-sidebar" data-simplebar>
                    <ul id="sidebarnav">
                        {/* Dashboard */}
                        {/* {(hasPerm("AllowedToDashboard")) && ( */}
                        <li className="sidebar-item">
                            <a
                                id="dashboard"
                                className="sidebar-link"
                                href="/dashboard"
                                aria-expanded="false"
                                onClick={(e) => {
                                    e.preventDefault();
                                    activeSingleNav("dashboard");
                                    window.location.href = "/dashboard";
                                }}
                            >
                                <span><i className="ti ti-layout-dashboard"></i></span>
                                <span className="hide-menu">Tableau de Bord</span>
                            </a>
                        </li>
                        {/* )} */}
                        {/* {(hasPerm("AllowedToMap")) && ( */}
                        <li className="sidebar-item menu-collapse" id="navigation-group">
                            <a
                                href="#"
                                className="sidebar-link has-arrow"
                                onClick={(e) => { e.preventDefault(); toggleCollapse("navigation-group"); }}
                            >
                                <span><i className="ti ti-map-2"></i></span>
                                <span className="hide-menu">Navigation</span>
                            </a>
                            <ul className="collapse first-level" id="navigation-group-children">
                                {/* {hasPerm("AllowedToMap") && renderSubItem("map", "/map", "Carte en Direct")}
                                    renderSubItem("map", "/map", "Carte en Direct")} */}
                                {renderSubItem("map", "/map", "Carte en Direct")}
                                {/* {renderSubItem("route-planning", "/navigation/planning", "Planification")}
                                {renderSubItem("simulation", "/simulation", "Simulation")}
                                {renderSubItem("obstacle-detection", "/navigation/detection", "Détection")} */}
                            </ul>
                        </li>
                        {/* )} */}
                        {/* Robots Group */}
                        {/* {(hasPerm("AllowedToRobots")) && ( */}
                        <li className="sidebar-item menu-collapse" id="robots-group">
                            <a
                                href="#"
                                className="sidebar-link has-arrow"
                                onClick={(e) => { e.preventDefault(); toggleCollapse("robots-group"); }}
                            >
                                <span><i className="ti ti-robot"></i></span>
                                <span className="hide-menu">Robots</span>
                            </a>
                            <ul className="collapse first-level" id="robots-group-children">
                                {renderSubItem("robots", "/robots", "Liste des Robots")}
                                {/* {hasPerm("AllowedToRobots") && renderSubItem("robots", "/robots", "Liste des Robots")}
                                    {renderSubItem("robot-control", "/robots/control", "Contrôle")}
                                    {renderSubItem("maintenance", "/robots/maintenance", "Maintenance")}
                                    {renderSubItem("robot-status", "/robots/status", "Statut", 2)} */}
                            </ul>
                        </li>
                        {/* )} */}

                        {/* Missions Group */}
                        {/* {(hasPerm("AllowedToMissions")) && ( */}
                        <li className="sidebar-item menu-collapse" id="missions-group">
                            <a
                                href="#"
                                className="sidebar-link has-arrow"
                                onClick={(e) => { e.preventDefault(); toggleCollapse("missions-group"); }}
                            >
                                <span><i className="ti ti-checklist"></i></span>
                                <span className="hide-menu">Missions</span>
                            </a>
                            <ul className="collapse first-level" id="missions-group-children">
                                {renderSubItem("missions", "/missions", "Missions Actives", 3)}
                                {/* {hasPerm("AllowedToMissions") && renderSubItem("missions", "/missions", "Missions Actives", 3)} */}
                                {/* {renderSubItem("missions-map", "/missions/map", "Carte des Missions")} */}

                            </ul>
                        </li>
                        {/* )} */}

                        {/* Navigation Group */}


                        {/* Monitoring Group */}
                        {/* {(hasPerm("AllowedToAlerts")) && ( */}
                        <li className="sidebar-item menu-collapse" id="monitoring-group">
                            <a
                                href="#"
                                className="sidebar-link has-arrow"
                                onClick={(e) => { e.preventDefault(); toggleCollapse("monitoring-group"); }}
                            >
                                <span><i className="ti ti-alert-circle"></i></span>
                                <span className="hide-menu">Surveillance</span>
                            </a>
                            <ul className="collapse first-level" id="monitoring-group-children">
                                {renderSubItem("alerts", "/alerts", "Alertes Actives", 5)}
                                {/* {hasPerm("AllowedToAlerts") && renderSubItem("alerts", "/alerts", "Alertes Actives", 5)} */}
                                {/* {renderSubItem("analytics", "/analytics", "Analytique")}
                                {renderSubItem("logs", "/monitoring/logs", "Journal")}
                                {renderSubItem("camera-feeds", "/monitoring/cameras", "Caméras")} */}
                            </ul>
                        </li>
                        {/* // Insérez ce bloc dans votre <ul id="sidebarnav">, par exemple après "monitoring-group" */}
                        <li className="sidebar-item menu-collapse" id="inclusion-group">
                            <a href="#" className="sidebar-link has-arrow" onClick={(e) => { e.preventDefault(); toggleCollapse("inclusion-group"); }}>
                                <span><i className="ti ti-message-circle"></i></span>
                                <span className="hide-menu">Inclusion Citoyenne</span>
                            </a>
                            <ul className="collapse first-level" id="inclusion-group-children">
                                {renderSubItem("citizen-reports", "/citizen-reports", "Signalements SMS/USSD", 4)}
                                {renderSubItem("open-data", "/open-data", "Portail Open Data")}
                            </ul>
                        </li>
                        {/* )} */}
                        {/* {(hasPerm("AllowedToUsers") || hasPerm("AllowedToPermissions")) && ( */}
                        <li className="sidebar-item menu-collapse" id="user-group">
                            <a
                                href="#"
                                className="sidebar-link has-arrow"
                                onClick={(e) => { e.preventDefault(); toggleCollapse("user-group"); }}
                            >
                                <span><i className="ti ti-alert-circle"></i></span>
                                <span className="hide-menu">Utilisateurs</span>
                            </a>
                            <ul className="collapse first-level" id="user-group-children">
                                {hasPerm("AllowedToUsers") && renderSubItem("users", "/users", "Utilisateurs")}
                                {renderSubItem("users", "/users", "Utilisateurs")}
                                {/* {hasPerm("AllowedToPermissions") && renderSubItem("permissions", "/permissions", "Permissions")} */}
                                {renderSubItem("permissions", "/permissions", "Permissions")}
                                {/* {renderSubItem("analytics", "/analytics", "Analytique")}
                                {renderSubItem("logs", "/monitoring/logs", "Journal")}
                                {renderSubItem("camera-feeds", "/monitoring/cameras", "Caméras")} */}
                            </ul>
                        </li>
                        {/* )} */}

                        {/* Energy */}
                        {/* <li className="sidebar-item">
                            <a
                                id="energy"
                                className="sidebar-link"
                                href="/energy"
                                aria-expanded="false"
                                onClick={(e) => {
                                    e.preventDefault();
                                    activeSingleNav("energy");
                                    window.location.href = "/energy";
                                }}
                            >
                                <span><i className="ti ti-bolt"></i></span>
                                <span className="hide-menu">Énergie</span>
                            </a>
                        </li> */}

                        {/* Settings */}
                        {/* <li className="sidebar-item">
                            <a
                                id="settings"
                                className="sidebar-link"
                                href="/settings"
                                aria-expanded="false"
                                onClick={(e) => {
                                    e.preventDefault();
                                    activeSingleNav("settings");
                                    window.location.href = "/settings";
                                }}
                            >
                                <span><i className="ti ti-settings"></i></span>
                                <span className="hide-menu">Paramètres</span>
                            </a>
                        </li> */}

                        {/* System Status Section
                        <li className="nav-small-cap mt-6">
                            <i className="ti ti-dots nav-small-cap-icon"></i>
                            <span className="hide-menu">Statut Système</span>
                        </li> */}

                        {/* <li className="sidebar-item">
                            <div className="sidebar-link p-3 bg-gray-800 bg-opacity-20 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center">
                                        <div className="h-2 w-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                                        <span className="text-sm">Système</span>
                                    </div>
                                    <span className="text-xs font-bold text-green-400">ACTIF</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <div className="h-2 w-2 rounded-full bg-blue-500 mr-2"></div>
                                        <span className="text-sm">Robots</span>
                                    </div>
                                    <span className="text-xs font-bold text-blue-400">5/8</span>
                                </div>
                            </div>
                        </li> */}
                    </ul>
                </nav>
            </div>
        </aside>
    );
};

export default Sidebar;
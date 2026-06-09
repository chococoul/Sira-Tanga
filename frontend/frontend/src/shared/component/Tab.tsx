import React from "react";
// import { ITabData } from "../../type";



interface TabsProps {
    tabs: ITabData[];
    activeTab: string;
    onChangeTab: (id: string) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChangeTab }) => {
    return (
        <div className="card">
            {/* Tabs Navigation */}
            <ul className="nav nav-pills user-profile-tab" id="pills-tab" role="tablist">
                {tabs.map((tab) => (
                    tab.hidden !== true && (
                        <li className="nav-item" role="presentation" key={tab.id}>
                            <button
                                className={`nav-link position-relative rounded-0 d-flex align-items-center justify-content-center bg-transparent fs-3 py-3 ${activeTab === tab.id ? "active" : ""}`}
                                id={`pills-${tab.id}-tab`}
                                data-bs-toggle="pill"
                                data-bs-target={`#pills-${tab.id}`}
                                type="button"
                                role="tab"
                                aria-controls={`pills-${tab.id}`}
                                aria-selected={activeTab === tab.id}
                                onClick={() => onChangeTab(tab.id)}
                            >
                                {tab.icon && <i className={`${tab.icon} me-2 fs-6`}></i>}
                                <span className="d-none d-md-block">{tab.label}</span>
                            </button>
                        </li>
                    )

                ))}
            </ul>

            {/* Tabs Content */}
            <div className="card-body">
                <div className="tab-content" id="pills-tabContent">
                    {tabs.map((tab) => (
                        <div
                            key={tab.id}
                            className={`tab-pane fade ${activeTab === tab.id ? "show active" : ""}`}
                            id={`pills-${tab.id}`}
                            role="tabpanel"
                            aria-labelledby={`pills-${tab.id}-tab`}
                            tabIndex={0}
                        >
                            <div className="row">
                                <div className="col-12">
                                    <div className="card w-100 border position-relative overflow-hidden mb-0 min-vh-30">
                                        <div className="card-body p-4">
                                            {tab.content}
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Tabs;

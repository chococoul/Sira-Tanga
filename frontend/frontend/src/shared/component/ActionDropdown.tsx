import React from "react";
import Button from "./Button";

interface ActionDropdownProps {
    onAdd?: () => void;
    modalTarget?: string;
    addButtonPermission?: boolean;
    onExport?: () => void;        // Trigger function for export
    onFilter?: () => void;        // Trigger function for filter
}

const ActionDropdown: React.FC<ActionDropdownProps> = ({
    onAdd,
    modalTarget,
    addButtonPermission,
    onExport,
    onFilter
}) => {
    return (
        <div className="dropdown">
            <button
                className="btn btn-primary dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
            >
                Action
            </button>

            <ul className="dropdown-menu dropdown-menu-end p-2">
                {/* ADD */}
                {addButtonPermission && (
                    <li>
                        <button
                            className="dropdown-item"
                            data-bs-toggle={modalTarget ? "modal" : undefined}
                            data-bs-target={modalTarget}
                            onClick={onAdd}
                        >
                            Ajouter
                        </button>
                    </li>
                )}

                {/* EXPORT */}
                {onExport && (
                    <li>
                        <button
                            className="dropdown-item"
                            onClick={onExport}
                        >
                            Exporter
                        </button>
                    </li>
                )}

                {/* FILTER */}
                {onFilter && (
                    <li>
                        <button
                            className="dropdown-item"
                            onClick={onFilter}
                        >
                            Filtrer
                        </button>
                    </li>
                )}
            </ul>
        </div>
    );
};

export default ActionDropdown;

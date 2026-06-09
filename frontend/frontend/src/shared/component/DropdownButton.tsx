import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import { IDropdownButtonData } from "../../type";

interface DropdownButtonProps {
    data?: IDropdownButtonData;
    onClick?: (e: any) => void;
}

const DropdownButton: React.FC<DropdownButtonProps> = (props) => {

    const { data, onClick } = props;

    const navigate = useNavigate();

    return (
        <div className="dropdown">
            <a
                className="btn btn-primary d-flex align-items-center ms-2 dropdown-toggle"
                role="button"
                id={data?.id}
                data-bs-toggle="dropdown"
                aria-haspopup="true"
                aria-expanded="false"
            >
                {data?.text || "Ajouter"}
            </a>
            <div className="dropdown-menu dropdown-menu-end" aria-labelledby={data?.id}>
                {data?.links?.map((link, index) => (
                    link.modalTarget ? (
                        <button
                            key={index}
                            type="button"
                            className="dropdown-item"
                            data-bs-toggle="modal"
                            data-bs-target={`#${link.modalTarget}`}
                            onClick={(e) => {
                                e.preventDefault();
                                if (link.onClick) link.onClick();
                            }}
                        >
                            {link.text}
                        </button>
                    ) : (
                        <a
                            key={index}
                            className="dropdown-item list-edit"
                            onClick={() => navigate(link.url || '')}
                        >
                            {link.text}
                        </a>
                    )
                ))}

            </div>
        </div>
    )
}

export default DropdownButton;
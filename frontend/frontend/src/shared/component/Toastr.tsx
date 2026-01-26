import { title } from "process";
import React, { useEffect, useState } from "react";

interface Toastrrops {
    title: string;
    message: string;
    type: 'success' | 'info' | 'warning' | 'error' | '';
    showToastr: boolean;
}

const Toastr: React.FC<Toastrrops> = (props) => {

    const { title, message, type, showToastr } = props;

    const [hideToastr, setHideToastr] = useState<boolean>(false);

    useEffect(() => {
        setHideToastr(!showToastr)
    }, [showToastr]);

    return (
        <>
            <div id="toast-top-center" className={`toast-container toastr toast-top-center-half ${hideToastr === true ? 'hide' : ''}`}>
                <div className={`toast toast-${type === '' ? 'info' : type}`} aria-live="polite" style={{ display: 'block', opacity: 0.888243 }}>
                    <div className="toast-title">
                        {title}
                    </div>
                    <div className="toast-message">
                        {message}
                    </div>
                </div>
            </div>
        </>
    )
}

export default Toastr;
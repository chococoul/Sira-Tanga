import React, { } from "react";

interface DataWidgetProps {
    icon: string;              // ex: "ti-chart-pie"
    value: string | number;    // ex: "750$", 259
    label: string;             // ex: "Weekly Income"
    color?:
    | "primary"
    | "secondary"
    | "success"
    | "danger"
    | "warning"
    | "info"
    | "light"
    | "dark";
    progress?: number;         // 0 → 100
    className?: string;        // col-lg-4 col-md-6 etc.
    showProgress?: boolean;    // optionnel
}


const DataWidget: React.FC<DataWidgetProps> = (
    {
        icon,
        value,
        label,
        color = "primary",
        progress = 0,
        className = "col-lg-4 col-md-6",
        showProgress
    }
) => {



    return (

        <div className={className}>
            <div className="card">
                <div className="card-body">

                    <div className="row">
                        <div className="col-3">
                            <div
                                className={`bg-${color}-subtle text-${color} rounded d-flex align-items-center justify-content-center p-8`}
                            >
                                <i className={`ti ${icon} fs-8`} />
                            </div>
                        </div>

                        <div className="col-9 d-flex align-items-center justify-content-end text-end">
                            <div>
                                <h4 className="card-title">{value}</h4>
                                <h6 className="card-subtitle mb-0">{label}</h6>
                            </div>
                        </div>
                    </div>

                    {showProgress && (
                        <div className="progress mt-3 text-bg-light">
                            <div
                                className={`progress-bar text-bg-${color}`}
                                role="progressbar"
                                style={{ width: `${progress}%`, height: "6px" }}
                                aria-valuenow={progress}
                                aria-valuemin={0}
                                aria-valuemax={100}
                            />
                        </div>
                    )}

                </div>
            </div>
        </div>

    )
}

export default DataWidget;
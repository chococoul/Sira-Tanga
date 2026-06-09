import React from "react";
import Chart from "react-apexcharts";
import { ApexAxisChartSeries, ApexOptions } from "apexcharts";

export interface LegendItem {
    label: string;
    color: "primary" | "info" | "success" | "warning" | "danger";
}

export interface MultiLineChartWidgetProps {
    title: string;
    subtitle?: string;

    series: ApexAxisChartSeries;
    options: ApexOptions;

    legends?: LegendItem[];

    height?: number;
    className?: string;
    footer?: React.ReactNode;
}


const MultiLineChartWidget: React.FC<MultiLineChartWidgetProps> = ({
    title,
    subtitle,
    series,
    options,
    legends,
    height = 280,
    className = "col-lg-8",
    footer,
}) => {
    return (
        <div className={className}>
            <div className="card">
                <div className="card-body">

                    <div className="d-md-flex align-items-center">
                        <div>
                            <h4 className="card-title">{title}</h4>
                            {subtitle && (
                                <p className="card-subtitle">{subtitle}</p>
                            )}
                        </div>

                        {legends && (
                            <div className="ms-auto">
                                <ul className="list-unstyled mb-0">
                                    {legends.map((legend, index) => (
                                        <li
                                            key={index}
                                            className={`list-inline-item text-${legend.color}`}
                                        >
                                            <span
                                                className={`round-8 text-bg-${legend.color} rounded-circle me-1 d-inline-block`}
                                            />
                                            {legend.label}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 mx-n6">
                        <Chart
                            type="bar"
                            series={series}
                            options={options}
                            height={height}
                        />

                        {footer && (
                            <div className="mt-3">
                                {footer}
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};

export default MultiLineChartWidget;
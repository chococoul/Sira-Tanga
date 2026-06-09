import React from "react";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";

export interface RadialLegendItem {
    label: string;
    color: "primary" | "info" | "warning" | "success" | "danger";
}

export interface RadialBarChartWidgetProps {
    title: string;
    subtitle?: string;

    yearlyLabel: string;
    yearlyValue: string | number;

    series: number[];
    options: ApexOptions;

    legends: RadialLegendItem[];

    selectOptions?: string[];
    selectedOption?: string;
    onSelectChange?: (value: string) => void;

    height?: number;
    className?: string;
}

const RadialBarChartWidget: React.FC<RadialBarChartWidgetProps> = ({
    title,
    subtitle,
    yearlyLabel,
    yearlyValue,
    series,
    options,
    legends,
    selectOptions,
    selectedOption,
    onSelectChange,
    height = 260,
    className = "col-lg-4",
}) => {
    return (
        <div className={className}>
            <div className="card">
                <div className="card-body">

                    {/* Header */}
                    <div className="d-flex align-items-center pb-3 border-bottom">
                        <div>
                            <h4 className="card-title">{title}</h4>
                            {subtitle && (
                                <p className="card-subtitle">{subtitle}</p>
                            )}
                        </div>

                        {selectOptions && (
                            <div className="ms-auto">
                                <select
                                    className="form-select w-auto"
                                    value={selectedOption}
                                    onChange={(e) => onSelectChange?.(e.target.value)}
                                >
                                    {selectOptions.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Yearly value */}
                    <div className="d-flex align-items-center mt-4">
                        <h5 className="text-muted fw-normal mb-0 fs-4">
                            {yearlyLabel}
                        </h5>
                        <div className="ms-auto">
                            <h2 className="fw-bolder mb-0 fs-7">{yearlyValue}</h2>
                        </div>
                    </div>

                    {/* Chart */}
                    <div className="position-relative mt-3 pt-2 text-center">
                        <Chart
                            type="donut"
                            series={series}
                            options={options}
                            height={height}
                        />

                        <i className="ti ti-map total-sales-icon text-muted fs-10 position-absolute top-50 start-50 translate-middle" />
                    </div>

                    {/* Legend */}
                    <ul className="list-unstyled d-flex justify-content-between mb-1 mt-2">
                        {legends.map((legend, index) => (
                            <li key={index} className="list-inline-item">
                                <span
                                    className={`round-8 text-bg-${legend.color} rounded-circle me-1 d-inline-block`}
                                />
                                {legend.label}
                            </li>
                        ))}
                    </ul>

                </div>
            </div>
        </div>
    );
};

export default RadialBarChartWidget;
import { ApexAxisChartSeries, ApexOptions } from "apexcharts";
import React from "react";
import Chart from "react-apexcharts";

type LineChartsWidgetProps = {
    title: string;
    subtitle?: string;

    series: ApexAxisChartSeries;
    options: ApexOptions;

    height?: number;
    className?: string;

    footer?: React.ReactNode; // ✅ pour Salary / Expense / KPIs
}

const LineChartsWidget: React.FC<LineChartsWidgetProps> = ({
    title,
    subtitle,
    series,
    options,
    height = 320,
    className = "col-lg-12",
    footer,
}) => {
    return (
        <div className={className}>
            <div className="card w-100 position-relative overflow-hidden">
                <div className="card-body">

                    <div className="mb-3">
                        <h5 className="card-title">{title}</h5>
                        {subtitle && (
                            <p className="card-subtitle mb-0">{subtitle}</p>
                        )}
                    </div>

                    <Chart
                        type={options.chart?.type || "bar"}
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
    );
};

export default LineChartsWidget;
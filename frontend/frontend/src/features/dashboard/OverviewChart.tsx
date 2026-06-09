import React from "react";

const OverviewChart: React.FC = () => {
    return (
        <div id="sales-overview" className="mt-4 mx-n6" style={{ minHeight: 280 }}>
            <div
                id="apexchartsrjitw4gx"
                className="apexcharts-canvas apexchartsrjitw4gx apexcharts-theme-light"
                style={{ width: 578, height: 265 }}
            >
                <svg
                    id="SvgjsSvg1695"
                    width={578}
                    height={265}
                    xmlns="http://www.w3.org/2000/svg"
                    version="1.1"
                    xmlnsXlink="http://www.w3.org/1999/xlink"
                    xmlnsSvgjs="http://svgjs.dev"
                    className="apexcharts-svg"
                    transform="translate(0, 0)"
                    style={{ background: "transparent" }}
                    {...({ "xmlnsData": "ApexChartsNS" } as any)}
                >
                    <foreignObject x={0} y={0} width={578} height={265}>
                        <div
                            className="apexcharts-legend"
                            // xmlns="http://www.w3.org/1999/xhtml"
                            style={{ maxHeight: 132.5 }}
                        />
                    </foreignObject>

                    {/* Y-Axis */}
                    <g
                        id="SvgjsG1779"
                        className="apexcharts-yaxis"
                        data-rel={0}
                        transform="translate(19.20098876953125, 0)"
                    >
                        <g id="SvgjsG1780" className="apexcharts-yaxis-texts-g">
                            {[400, 300, 200, 100].map((value, index) => (
                                <text
                                    key={index}
                                    fontFamily="inherit"
                                    x={20}
                                    y={31.3 + index * 64.704}
                                    textAnchor="end"
                                    dominantBaseline="auto"
                                    fontSize="11px"
                                    fontWeight={400}
                                    fill="#adb0bb"
                                    className="apexcharts-text apexcharts-yaxis-label"
                                    style={{ fontFamily: "inherit" }}
                                >
                                    <tspan>{value}</tspan>
                                    <title>{value}</title>
                                </text>
                            ))}
                        </g>
                    </g>

                    {/* Inner Graphical Area */}
                    <g
                        id="SvgjsG1697"
                        className="apexcharts-inner apexcharts-graphical"
                        transform="translate(37.20098876953125, 30)"
                    >
                        <defs id="SvgjsDefs1696">
                            <linearGradient id="SvgjsLinearGradient1700" x1="0" y1="0" x2="0" y2="1">
                                <stop stopOpacity={0.4} stopColor="rgba(216,227,240,0.4)" offset="0" />
                                <stop stopOpacity={0.5} stopColor="rgba(190,209,230,0.5)" offset="1" />
                            </linearGradient>
                            <clipPath id="gridRectMaskrjitw4gx">
                                <rect width={549.799} height={199.112} x={-4.5} y={-2.5} fill="#fff" />
                            </clipPath>
                            <clipPath id="gridRectMarkerMaskrjitw4gx">
                                <rect width={544.799} height={198.112} x={-2} y={-2} fill="#fff" />
                            </clipPath>
                        </defs>

                        {/* Example Bar */}
                        <path
                            d="M 26.1386 253.817 L 26.1386 34.1178 C 26.1386 31.6178 28.6386 29.1178 31.1386 29.1178 L 35.0665 29.1178 C 37.5665 29.1178 40.0665 31.6178 40.0665 34.1178 L 40.0665 253.817 C 40.0665 256.317 37.5665 258.817 35.0665 258.817 L 31.1386 258.817 C 28.6386 258.817 26.1386 256.317 26.1386 253.817 Z"
                            fill="var(--bs-primary)"
                            stroke="transparent"
                            strokeWidth={5}
                            className="apexcharts-bar-area"
                        />

                        {/* Ajoute les autres barres ici de façon similaire */}
                    </g>


                </svg>
            </div>
        </div>
    );
};

export default OverviewChart;





import React from "react";
import { IBreadcrumbData } from "../type";

interface BreadcrumbProps {
    data: IBreadcrumbData;
}

const Breadcrumb: React.FC<BreadcrumbProps> = (props) => {

    const { data } = props;
    return (
        <div className="col-lg-8 col-md-6 col-12 align-self-center">
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb align-items-center">
                    <li className="breadcrumb-item">
                        <a className="text-muted text-decoration-none" href={data.icon.link}>
                            <i className={`${data.icon.icon} fs-5`}></i>
                        </a>
                    </li>
                    {data.levels.map((value, index) => (
                        value.link ? (
                            <li key={index} className="breadcrumb-item">
                                <a className="text-muted text-decoration-none" href={value.link}>
                                    {value.text}
                                </a>
                            </li>
                        ) : (
                            <li key={index} className="breadcrumb-item" aria-current="page">
                                {value.text}
                            </li>
                        )


                    ))}

                </ol>
            </nav>
            <h2 className="mb-4 fw-bolderer fs-8 mt-2">{data.title}</h2>
        </div>
    )
}

export default Breadcrumb;
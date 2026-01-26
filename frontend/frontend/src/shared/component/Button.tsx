import React, { useEffect, useState } from "react";
import Spinners from "../../helpers/Spinners";
import { IButtonData } from "../../type";


interface ButtonProps {
    data: IButtonData;
    onClick?: (e: any) => void;
}


const Button: React.FC<ButtonProps> = (props) => {

    const { data, onClick } = props;

    const [type, setType] = useState<string>('');
    const [submiting, setSubmiting] = useState<boolean>(false);
    const [currentButtonData, setCurrentButtonData] = useState<IButtonData>();

    useEffect(() => {
        console.log('button data', data)
    }, [])

    // useEffect(() => {
    //     setCurrentButtonData(data)
    // }, [data])
    useEffect(() => {
        if (JSON.stringify(currentButtonData) !== JSON.stringify(data)) {
            setCurrentButtonData(data);
        }
    }, [data]);


    return (
        currentButtonData?.dataBsTarget || currentButtonData?.dataBsToggle ? (
            <a
                href="javascript:void(0)"
                className="btn btn-primary d-flex align-items-center ms-2"
                data-bs-toggle={currentButtonData?.dataBsToggle}
                data-bs-target={currentButtonData?.dataBsTarget}
                onClick={(e) => {
                    if (onClick) {
                        onClick!(e)
                    }
                }}

            >
                {currentButtonData?.icon && (
                    <i className={`${currentButtonData?.icon} me-1`}></i>
                )}
                {currentButtonData?.text}
            </a>
        ) : (
            <button
                className={`btn ${currentButtonData?.type} ${currentButtonData?.size}`}
                data-bs-dismiss={currentButtonData?.dataBsDismiss ? currentButtonData?.dataBsDismiss : ''}
                onClick={(e) => {
                    if (onClick) {
                        onClick!(e)
                    }
                }}
                disabled={currentButtonData?.disabled}
            >
                <span className='d-flex align-items-center gap-1'>
                    {currentButtonData?.icon && (
                        <i className={`${currentButtonData?.icon}`}></i>
                    )}
                    {currentButtonData?.text}
                    {currentButtonData?.spinning && (
                        <Spinners sizeFromProps={1} />
                    )}
                </span>
            </button>
        )

    )
}

export default Button;
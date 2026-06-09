import React, { useEffect, useState } from "react";
import Spinners from "../../helpers/Spinners";
// import { IButtonGroupData } from "../../type";


interface ButtonGroupProps {
    data: IButtonGroupData;
    onClick?: (e: any) => void;
}


const ButtonGroup: React.FC<ButtonGroupProps> = (props) => {

    const { data, onClick } = props;

    const [type, setType] = useState<string>('');
    const [submiting, setSubmiting] = useState<boolean>(false);
    const [currentButtonGroupData, setCurrentButtonGroupData] = useState<IButtonGroupData>();

    useEffect(() => {
        console.log('button data', data)
    }, [])

    useEffect(() => {
        setCurrentButtonGroupData(data)
    }, [data])

    return (
        <>
            <div className="btn-group">
                <button className="btn btn-primary dropdown-toggle" type="button" id="dropdownMenuButton" data-bs-toggle="dropdown" aria-expanded="false">
                    {currentButtonGroupData?.text}
                </button>
                <ul className="dropdown-menu" aria-labelledby="dropdownMenuButton">
                    {currentButtonGroupData?.menus?.map((item) => (
                        <li>
                            {item?.dataBsTarget || item?.dataBsToggle ?
                                (
                                    <a
                                        className="dropdown-item"
                                        href="javascript:void(0)"
                                        data-bs-toggle={item?.dataBsToggle}
                                        data-bs-target={item?.dataBsTarget}
                                        onClick={(e) => {
                                            if (onClick) {
                                                onClick!(item)
                                            }
                                        }}
                                    >
                                        {currentButtonGroupData?.icon && (
                                            <i className={`${currentButtonGroupData?.icon} me-1`}></i>
                                        )}
                                        {item.text}
                                    </a>
                                ) :
                                (
                                    <a
                                        className="dropdown-item"
                                        onClick={(e) => {
                                            if (onClick) {
                                                onClick!(item.text)
                                            }
                                        }}
                                    >
                                        {item.text}
                                    </a>
                                )
                            }

                        </li>
                    ))}
                </ul>
            </div>
        </>
    )
}

export default ButtonGroup;
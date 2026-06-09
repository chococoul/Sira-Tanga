import React, { useEffect, useState } from "react";
import Select from "react-select";
import { useAppSelector } from "../../app/hooks";
// import { selectAuthUserPermissions } from "../../features/user/userSlice";
import Alerts from "../../helpers/Alerts";
import Button from "./Button";
// import { IButtonData, IField, IModalData, IResponse } from "../../type";

interface ModalProps {
    data: IModalData;
    submit: (payload: any) => Promise<IResponse>;
}

const Modal: React.FC<ModalProps> = (props) => {

    const { data, submit } = props

    // const authUserPermissions = useAppSelector(selectAuthUserPermissions);

    const [payload, setPayload] = useState<any>();
    const [requestResponse, setRequestResponse] = useState<IResponse>();
    const [cancelButtonData, setCancelButtonData] = useState<IButtonData>();
    const [submitButtonData, setSubmitButtonData] = useState<IButtonData>();

    useEffect(() => {
        setCancelButtonData({ text: 'Annuler', type: "bg-danger-subtle text-danger", size: "", dataBsDismiss: "modal", });
        setSubmitButtonData({ text: 'Soumettre', type: "btn-primary", size: "" });
    }, []);

    useEffect(() => {
        if (requestResponse?.status === 'Success') {
            setSubmitButtonData((prevState: any) => { return { ...prevState, disabled: false, spinning: false } });
        }
    }, [requestResponse]);

    const handleSubmit = async () => {
        setSubmitButtonData((prevState: any) => { return { ...prevState, disabled: true, spinning: true } });
        let resp = await submit(payload);
        setRequestResponse(resp);
    }

    const initializeModal = () => {
        setSubmitButtonData((prevState: any) => { return { ...prevState, disabled: false, spinning: false } });
        setRequestResponse({ status: '', message: undefined })
        // initializeForm() ===> TOOD: create a new function named initializeForm and call them when cancel button clicked
    }

    const getFieldByType = (field: IField) => {
        switch (field.type) {
            case 'select':
                return (
                    <div className={`col-md-${field.width} mb-3`}>
                        <div>
                            <label className="form-label">{field.label}</label>
                            <Select
                                isMulti={field.isMulti ? field.isMulti : false}
                                options={field.options}
                                isDisabled={field.disabled ? field.disabled : false}
                                required={field.required ? field.required : false}
                            />
                        </div>
                    </div>
                )
            case 'textarea':
                return (
                    <div className={`col-md-${field.width} mb-3`}>
                        <div>
                            <label className="form-label">{field.label}</label>
                            <textarea
                                className="form-control"
                                name='firstName'
                                required={field.required ? field.required : false}
                                disabled={field.disabled ? field.disabled : false}
                            />
                        </div>
                    </div>
                )
            default:
                return (
                    <div className={`col-md-${field.width} mb-3`}>
                        <div>
                            <label className="form-label">{field.label}</label>
                            <input
                                className="form-control"
                                name='firstName'
                                type={field.type}
                                required={field.required ? field.required : false}
                                disabled={field.disabled ? field.disabled : false}
                            />
                        </div>
                    </div>
                )
        }
    }

    const getModalFields = () => {
        return (
            <div className="row">
                {data.fields?.map((field: any) => (

                    getFieldByType(field)

                ))}

            </div>
        )
    }

    return (
        <div
            className="modal fade"
            id="modal"
            tabIndex={-1}
            role="dialog"
            aria-labelledby="addusersmodalTitle"
            aria-hidden="true"
            data-bs-backdrop="static"
            data-bs-keyboard="false"
        >
            <div className="modal-dialog modal-dialog-centered" role="document">
                <div className="modal-content border-0">
                    <div className="modal-header text-bg-primary">
                        <h6 className="modal-title text-white">{data.title}</h6>
                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            data-bs-dismiss="modal"
                            aria-label="Close"
                            onClick={(e) => initializeModal()}
                        >
                        </button>
                    </div>
                    <div className="modal-body">
                        <div className="notes-box">
                            <div className="notes-content">
                                {data.fields ? getModalFields() : <p>{data.content}</p>}
                                {requestResponse?.status === 'Failed' && (
                                    <Alerts type="danger" message={requestResponse.message!} />
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <div className="d-flex gap-6">
                            <Button
                                data={cancelButtonData!}
                                onClick={(e) => initializeModal()}
                            />
                            <Button
                                data={submitButtonData!}
                                onClick={(e) => handleSubmit()} />
                        </div>
                    </div>
                </div>
            </div>
        </div >
    )
}

export default Modal;
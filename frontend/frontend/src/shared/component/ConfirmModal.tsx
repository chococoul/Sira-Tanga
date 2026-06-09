import React, { useEffect, useRef, useState } from "react";
import Alerts from "../../helpers/Alerts";
import Spinners from "../../helpers/Spinners";
// import { IResponse } from "../../type";

interface ConfirmModalProps {
    title: string;
    id: string;
    message: string;
    isOpen: boolean;
    onConfirm: () => Promise<IResponse>;
    onCancel: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ title, id, message, isOpen, onConfirm, onCancel }) => {

    const closeButtonlRef = useRef<HTMLButtonElement>(null);
    const [submiting, setSubmiting] = useState<boolean>(false);
    const [showError, setShowError] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>('');

    useEffect(() => {
        if (isOpen === false) {
            closeButtonlRef.current?.click();
            setShowError(false);
            setErrorMessage('');
        }
    }, [isOpen])

    const handleConfirm = async (data: any) => {
        try {
            setSubmiting(true);
            const response = await onConfirm();

            if (response?.status === 'Success') {
                setSubmiting(false);
            } else {
                setShowError(true);
                setErrorMessage(response?.message!);
                setSubmiting(false);
            }
        } catch (error) {
        }
    };

    return (
        <div
            className={`modal fade ${isOpen ? "show d-block" : ""}`}
            id={id}
            tabIndex={-1}
            role="dialog"
            aria-labelledby={`${id}Title`}
            // aria-hidden={!isOpen}
            aria-hidden="true"
            data-bs-backdrop="static"
            data-bs-keyboard="false"
        >
            <div className="modal-dialog modal-dialog-centered" role="document">
                <div className="modal-content border-0">
                    <div className="modal-header text-bg-primary">
                        <h6 className="modal-title text-white">{title}</h6>
                        <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" onClick={onCancel}></button>
                    </div>
                    <div className="modal-body">
                        <p>{message}</p>
                    </div>
                    {showError === true && (
                        <Alerts type="danger" message={errorMessage} />
                    )}
                    <div className="modal-footer">
                        <button ref={closeButtonlRef} className="btn bg-danger-subtle text-danger" data-bs-dismiss="modal" onClick={onCancel}>Annuler</button>
                        <button
                            className="btn btn-primary"
                            disabled={submiting}
                            onClick={handleConfirm}
                        >
                            <span className='d-flex align-items-center gap-2'>
                                Confirmer
                                {submiting && (
                                    <Spinners sizeFromProps={1} />
                                )}
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;

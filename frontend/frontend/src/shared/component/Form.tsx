import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import Alerts from "../../helpers/Alerts";
import Spinners from "../../helpers/Spinners";
import Toastr from "./Toastr";
// import { IField, IResponse } from "../../type";

interface FormProps {
    title?: string;
    fields: IField[];
    onSubmit: (data: any) => Promise<IResponse>;
    initialData?: any;
    permissions?: boolean;
}

const Form: React.FC<FormProps> = ({ title, fields, onSubmit, initialData, permissions }) => {

    const { control, handleSubmit, reset } = useForm({ defaultValues: initialData || {} });

    const [submiting, setSubmiting] = useState<boolean>(false);
    const [showError, setShowError] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>("");
    const [showToastr, setShowToastr] = useState<boolean>(false);
    const [toastrTitle, setToastrTitle] = useState<string>("");
    const [toastrMessage, setToastrMessage] = useState<string>("");
    const [toastrType, setToastrType] = useState<'success' | 'info' | 'warning' | 'error' | ''>('');


    useEffect(() => {
        reset(initialData || {})
    }, [initialData, reset]);

    useEffect(() => {
        if (showToastr === true) {
            const timer = setTimeout(() => {
                setShowToastr(false);
                setToastrMessage('');
                setToastrTitle('');
                setToastrType('');
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [showToastr])

    const handleFormSubmit = async (data: any) => {
        try {
            setSubmiting(true);
            const response = await onSubmit(data);
            if (response?.status === "Success") {
                reset();
                setShowError(false);
                setErrorMessage("");
                setSubmiting(false);
                setToastrTitle('Succès!!!');
                setToastrMessage('Les modifications ont été enregistrées avec succès.');
                setToastrType('success');
                setShowToastr(true);

            } else {
                setShowError(true);
                setErrorMessage(response?.message!);
                setSubmiting(false);
            }
        } catch (error) {
            setShowError(true);
            setErrorMessage("An error occurred. Please try again.");

        }
    };

    return (
        <div className="form-container">
            <h3>{title}</h3>
            <form onSubmit={handleSubmit(handleFormSubmit)}>
                <div className="row">
                    {fields.map((field) => {
                        const isCheckbox = field.type === "checkbox";
                        return (
                            <div key={field.name!} className={`mb-3 ${isCheckbox ? 'col-md-12 d-flex align-items-center' : 'col-md-6'}`}>
                                {!isCheckbox && (
                                    <label className="form-label">
                                        {field.label}
                                        {field.required && <span className="text-danger">*</span>}
                                    </label>
                                )}
                                <Controller
                                    name={field.name!}
                                    control={control}
                                    defaultValue={initialData?.[field.name!] || ""}
                                    rules={{ required: field.required }}
                                    render={({ field }) => {
                                        const fieldType = fields.find((f) => f.name === field.name)?.type;
                                        const fieldDisabled = fields.find((f) => f.name === field.name)?.disabled;
                                        const fieldTyOptions = fields.find((f) => f.name === field.name)?.options;
                                        const isMulti = fields.find((f) => f.name === field.name)?.isMulti;
                                        return fieldType === "select" ? (
                                            <Select
                                                {...field}
                                                isMulti={isMulti} // Pass isMulti prop
                                                options={fieldTyOptions}
                                                isDisabled={fieldDisabled}
                                                menuPortalTarget={document.body}
                                                value={isMulti
                                                    ? fieldTyOptions?.filter(option => field.value.includes(option.value))
                                                    : fieldTyOptions?.find(option => option.value === field.value)
                                                }
                                                onChange={(selectedOptions: any) => {
                                                    // For multi-select, handle array of selected values
                                                    if (isMulti) {
                                                        const selectedValues = selectedOptions ? selectedOptions.map((option: any) => option.value) : [];
                                                        field.onChange(selectedValues); // Pass selected values as array
                                                    } else {
                                                        field.onChange(selectedOptions ? selectedOptions.value : ''); // Single value
                                                    }
                                                }}
                                            />
                                        ) : fieldType === "textarea" ? (
                                            <textarea {...field} className="form-control" rows={3} disabled={fieldDisabled} ></textarea>
                                        ) : isCheckbox ? (
                                            <input
                                                type="checkbox"
                                                checked={field.value || false}
                                                onChange={(e) => field.onChange(e.target.checked)}
                                                className="form-check-input"
                                                disabled={fieldDisabled}
                                            />
                                        ) : (
                                            <input {...field} type={fieldType} className="form-control" disabled={fieldDisabled} />
                                        );
                                    }}
                                />
                                {isCheckbox && (
                                    <label className="form-label ms-2" htmlFor={field.name}>{field.label}</label>
                                )}
                            </div>
                        )
                    })}

                    {/* {fields.map((field) => {
                        const isCheckbox = field.type === "checkbox";

                        return (
                            <div
                                key={field.name!}
                                className={`mb-3 ${isCheckbox ? 'col-md-12 d-flex align-items-center' : 'col-md-6'}`}
                            >
                                {!isCheckbox && (
                                    <label className="form-label">{field.label}</label>
                                )}

                                <Controller
                                    name={field.name!}
                                    control={control}
                                    defaultValue={initialData?.[field.name!] || (isCheckbox ? false : "")}
                                    rules={{ required: field.required }}
                                    render={({ field }) => {
                                        const fieldType = fields.find((f) => f.name === field.name)?.type;
                                        const fieldDisabled = fields.find((f) => f.name === field.name)?.disabled;
                                        const fieldTyOptions = fields.find((f) => f.name === field.name)?.options;
                                        const isMulti = fields.find((f) => f.name === field.name)?.isMulti;

                                        if (fieldType === "select") {
                                            return (
                                                <Select
                                                    {...field}
                                                    isMulti={isMulti}
                                                    options={fieldTyOptions}
                                                    isDisabled={fieldDisabled}
                                                    menuPortalTarget={document.body}
                                                    value={isMulti
                                                        ? fieldTyOptions?.filter(option => field.value.includes(option.value))
                                                        : fieldTyOptions?.find(option => option.value === field.value)
                                                    }
                                                    onChange={(selectedOptions: any) => {
                                                        if (isMulti) {
                                                            const selectedValues = selectedOptions ? selectedOptions.map((option: any) => option.value) : [];
                                                            field.onChange(selectedValues);
                                                        } else {
                                                            field.onChange(selectedOptions ? selectedOptions.value : '');
                                                        }
                                                    }}
                                                />
                                            );
                                        } else if (fieldType === "textarea") {
                                            return (
                                                <textarea {...field} className="form-control" rows={3} disabled={fieldDisabled} />
                                            );
                                        } else if (fieldType === "checkbox") {
                                            return (
                                                <div className="form-check">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id={field.name}
                                                        checked={field.value || false}
                                                        onChange={(e) => field.onChange(e.target.checked)}
                                                        disabled={fieldDisabled}
                                                    />
                                                    <label className="form-check-label ms-2" htmlFor={field.name}>
                                                        {fields.find((f) => f.name === field.name)?.label}
                                                    </label>
                                                </div>
                                            );
                                        } else {
                                            return (
                                                <input {...field} type={fieldType} className="form-control" disabled={fieldDisabled} />
                                            );
                                        }
                                    }}
                                />
                            </div>
                        );
                    })} */}

                </div>
                {showError && <Alerts type="danger" message={errorMessage} />}
                <div className="col-12">
                    <div className="d-flex align-items-center justify-content-end mt-4 gap-6">
                        <button
                            className="btn btn-primary"
                            disabled={submiting || permissions}
                        >
                            <span className='d-flex align-items-center gap-2'>
                                Soumettre
                                {submiting && (
                                    <Spinners sizeFromProps={1} />
                                )}
                            </span>
                        </button>
                    </div>
                </div>

            </form>
            <Toastr
                title={toastrTitle}
                message={toastrMessage}
                type={toastrType}
                showToastr={showToastr}
            />
        </div>
    );
};

export default Form;

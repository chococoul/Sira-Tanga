import { title } from "process";
import React, { forwardRef, useEffect, useLayoutEffect, useRef, useState, useImperativeHandle } from "react";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import Alerts from "../../helpers/Alerts";
import Spinners from "../../helpers/Spinners";
import CreatableSelect from 'react-select/creatable';
// import { IField, IResponse } from "../../type";

interface FormModalProps {
    title: string;
    id: string;
    fields: IField[];
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: any) => Promise<IResponse>;
    initialData?: any;
    onFieldWatchChange?: (values: any, helpers: { resetField: (fieldName: string) => void }) => void;

    children?: React.ReactNode; // ✅ Add this
    size?: 'sm' | 'lg' | 'xl';
    renderExtra?: React.ReactNode;
}


const FormModal = forwardRef<any, FormModalProps>((
    {
        title, fields, isOpen, id, onClose, onSubmit, initialData,
        onFieldWatchChange, children, renderExtra, size
    },
    ref
) => {


    const {
        control,
        handleSubmit,
        reset,
        watch,
        getValues,
        setValue,
    } = useForm({ defaultValues: initialData || {} });


    const closeButtonlRef = useRef<HTMLButtonElement>(null);
    const [showError, setShowError] = useState<boolean>(false);
    const [submiting, setSubmiting] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string>('');
    const [formKey, setFormKey] = useState(0);
    useImperativeHandle(ref, () => ({
        getFieldValue: (name: string) => getValues(name),
        setFieldValue: (name: string, value: any) => setValue(name, value)
    }));
    useEffect(() => {
        const subscription = watch((values: any) => {
            if (onFieldWatchChange) {
                onFieldWatchChange(values, {
                    resetField: (fieldName: string) => {
                        reset({ ...values, [fieldName]: '' }); // reset le champ
                    }
                });
            }
        });
        return () => subscription.unsubscribe();
    }, [watch, onFieldWatchChange, reset]);


    useEffect(() => {
        if (isOpen === false) {
            closeButtonlRef.current?.click();
            setShowError(false);
            setErrorMessage('');
        }
    }, [isOpen])

    useEffect(() => {
        if (isOpen) {
            reset(initialData || {});
            setFormKey(prev => prev + 1);
        }
    }, [isOpen, initialData, reset]);

    useLayoutEffect(() => {
        if (isOpen) {
            // Force le reset du formulaire AVANT l'affichage
            reset(initialData || {});
        }
    }, [isOpen, initialData, reset]);

    const handleFormSubmit = async (data: any) => {
        console.log('user data', data)
        try {
            setSubmiting(true);
            const response = await onSubmit(data);

            if (response?.status === 'Success') {
                reset({ ...initialData, amount: "" });

                setShowError(false);
                setErrorMessage('');
                onClose();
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
            className={`modal fade ${isOpen ? 'show d-block' : ''}`}
            id={id}
            tabIndex={-1}
            role="dialog"
            aria-labelledby={`${id}Title`}
            aria-hidden="true"
            data-bs-backdrop="static"
            data-bs-keyboard="false"
        >
            <div className={`modal-dialog modal-dialog-centered ${size ? `modal-${size}` : ''}`} role="document">
                <div className="modal-content border-0">
                    <div className="modal-header text-bg-primary">
                        <h6 className="modal-title text-white">{title}</h6>
                        <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close" onClick={onClose}></button>
                    </div>
                    <div className="modal-body">
                        {children ? children : (
                            <>
                                <form key={formKey} onSubmit={handleSubmit(handleFormSubmit)} id={`${id}Title`}>
                                    <div className="row">
                                        {fields.map((field) => {
                                            const fieldId = `${id}-${field.name}`;
                                            return (
                                                <div key={field.name} className="col-md-12 mb-3 align-items-center gap-1">
                                                    <label className="form-label" htmlFor={fieldId}>
                                                        {field.label}
                                                        {field.required && <span className="text-danger">*</span>}
                                                    </label>

                                                    <Controller
                                                        name={field.name!}
                                                        control={control}
                                                        rules={{ required: field.required }}
                                                        render={({ field }) => {
                                                            const fieldType = fields.find(f => f.name === field.name)?.type;
                                                            const fielDisabled = fields.find(f => f.name === field.name)?.disabled;
                                                            const fieldTyOptions = fields.find(f => f.name === field.name)?.options;
                                                            const isMulti = fields.find(f => f.name === field.name)?.isMulti;
                                                            const fieldMeta = fields.find(f => f.name === field.name);
                                                            const fieldMax = fields.find(f => f.name === field.name)?.max;
                                                            return (
                                                                fieldType === "select" ? (
                                                                    <Select
                                                                        {...field}
                                                                        isMulti={isMulti}
                                                                        inputId={fieldId}
                                                                        options={fieldTyOptions}
                                                                        isDisabled={fielDisabled}
                                                                        value={isMulti
                                                                            ? fieldTyOptions?.filter(option => field.value?.includes(option.value))
                                                                            : fieldTyOptions?.find(option => option.value === field.value)
                                                                        }
                                                                        onChange={(selectedOptions: any) => {
                                                                            if (isMulti) {
                                                                                const selectedValues = selectedOptions ? selectedOptions.map((option: any) => option.value) : [];
                                                                                field.onChange(selectedValues);
                                                                                if (fieldMeta?.onChange)
                                                                                    fieldMeta?.onChange!(selectedValues);
                                                                            } else {
                                                                                field.onChange(selectedOptions ? selectedOptions.value : '');
                                                                                if (fieldMeta?.onChange)
                                                                                    fieldMeta?.onChange!(selectedOptions ? selectedOptions.value : '');
                                                                            }
                                                                        }}
                                                                    />
                                                                ) : fieldType === "creatable-select" ? (
                                                                    <CreatableSelect
                                                                        {...field}
                                                                        isMulti={isMulti}
                                                                        inputId={fieldId}
                                                                        isDisabled={fielDisabled}
                                                                        options={fieldTyOptions}
                                                                        value={isMulti
                                                                            ? fieldTyOptions?.filter(option => field.value?.includes(option.value))
                                                                            : fieldTyOptions?.find(option => option.value === field.value)}
                                                                        onChange={(selectedOptions: any) => {
                                                                            if (isMulti) {
                                                                                const selectedValues = selectedOptions ? selectedOptions.map((option: any) => option.value) : [];
                                                                                field.onChange(selectedValues);
                                                                                fieldMeta?.onChange?.(selectedOptions);
                                                                            } else {
                                                                                field.onChange(selectedOptions ? selectedOptions.value : '');
                                                                                fieldMeta?.onChange?.(selectedOptions);
                                                                            }
                                                                        }}
                                                                        onCreateOption={(val: any) => {
                                                                            const newOption = { label: val, value: val };
                                                                            fieldMeta?.onCreateOption?.(val, field.onChange, field.value);
                                                                        }}
                                                                    />

                                                                ) : fieldType === "textarea" ? (
                                                                    <textarea {...field} className="form-control" rows={3} id={fieldId}></textarea>
                                                                ) : fieldType === "checkbox" ? (
                                                                    <input {...field} type={fieldType} className="form-check-input ms-2" id={fieldId} />
                                                                ) : fieldType === "radio" ? (
                                                                    <div className="d-flex gap-3">
                                                                        {fieldTyOptions?.map((option, index) => {
                                                                            const radioId = `${fieldId}-${index}`;
                                                                            return (

                                                                                <label key={option.value} className="form-check form-check-inline">
                                                                                    <input
                                                                                        type="radio"
                                                                                        id={radioId}
                                                                                        value={option.value}
                                                                                        checked={field.value === option.value}
                                                                                        onChange={() => field.onChange(option.value)}
                                                                                        className="form-check-input"
                                                                                        name={field.name}
                                                                                    />
                                                                                    <span className="form-check-label ms-1">{option.label}</span>
                                                                                </label>
                                                                            )
                                                                        })}
                                                                    </div>
                                                                ) : fieldType === "file" ? (
                                                                    <input
                                                                        type="file"
                                                                        id={fieldId}
                                                                        className="form-control"
                                                                        onChange={(e) => {
                                                                            const file = e.target.files?.[0];
                                                                            if (file) {
                                                                                field.onChange(file);
                                                                            }
                                                                        }}
                                                                    />
                                                                ) : (
                                                                    <>
                                                                        <input
                                                                            {...field}
                                                                            type={fieldType}
                                                                            id={fieldId}
                                                                            className="form-control"
                                                                            disabled={fielDisabled}
                                                                            max={fieldMax}
                                                                            onInput={(e) => {
                                                                                const max = fieldMax !== undefined ? Number(fieldMax) : Infinity;
                                                                                const value = parseFloat(e.currentTarget.value);
                                                                                if (!isNaN(value) && value > max) {
                                                                                    e.currentTarget.value = max.toString();
                                                                                    field.onChange(max);
                                                                                }
                                                                            }}
                                                                        />
                                                                    </>
                                                                )


                                                            )
                                                        }}
                                                    />
                                                </div>
                                            )
                                        })}
                                    </div>
                                </form>

                                {renderExtra && (
                                    <div className="mt-3">
                                        {renderExtra}
                                    </div>
                                )}

                            </>
                        )}
                        {showError === true && (
                            <Alerts type="danger" message={errorMessage} />
                        )}
                    </div>
                    <div className="modal-footer">
                        {children ? (
                            <button
                                className="btn bg-danger-subtle text-danger"
                                data-bs-dismiss="modal"
                                onClick={onClose}
                            >
                                Fermer
                            </button>
                        ) : (
                            <>
                                <button
                                    ref={closeButtonlRef}
                                    className="btn bg-danger-subtle text-danger"
                                    data-bs-dismiss="modal"
                                    onClick={onClose}
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={submiting}
                                    onClick={handleSubmit(handleFormSubmit)}
                                >
                                    <span className='d-flex align-items-center gap-2'>
                                        Soumettre
                                        {submiting && <Spinners sizeFromProps={1} />}
                                    </span>
                                </button>
                            </>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
});

export default FormModal
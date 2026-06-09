import React, { createRef, useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../../../app/hooks';
import Alerts from '../../../helpers/Alerts';
import Spinners from '../../../helpers/Spinners';
import { createRoleAsync, getPermissionsAsync, getRolesAsync, selectPermissionList, selectRoleStatus } from '../roleslice';
import Select from "react-select";

interface RoleDialogProps { }

const RoleDialog: React.FC<RoleDialogProps> = () => {
    const dispatch = useAppDispatch();
    const status = useAppSelector(selectRoleStatus);
    const permissions = useAppSelector(selectPermissionList);
    const closeDialogRef = createRef<HTMLButtonElement>();
    const [role, setRole] = useState<ICreateRole>();
    type Errors = Partial<Record<keyof IRole, string>>;
    const [errors, setErrors] = useState<Errors>({});
    const [displayErrorMessage, setDisplayErrorMessage] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState('');


    useEffect(() => {
        if (permissions && permissions.length === 0) {
            dispatch(getPermissionsAsync());
        }
    }, []);

    useEffect(() => {
        if (status === 'success') {
            closeDialogRef.current?.click();
            initializeForm();
        }
    }, [status]);
    const validate = (newRole: ICreateRole): Errors => {
        const newErrors: Errors = {};
        if (!newRole.name || newRole.name === "") {
            newErrors.name = "Le nom est requis";
        }
        return newErrors;
    };
    const dataValidation = (): boolean => {
        return role?.name === "";
    };
    const formIsInvalide = (): boolean => {
        return Object.keys(errors).length > 0 || dataValidation();
    };

    const handleCreateRole = (roleData: ICreateRole) => {
        dispatch(createRoleAsync(roleData!)).then((resp: any) => {
            if (resp.meta.requestStatus === 'fulfilled') {
                dispatch(getRolesAsync());
                setDisplayErrorMessage(false)
                window.location.href = `/admin/roles/list`
            } else if (resp.meta.requestStatus === 'rejected') {
                setErrorMessage(`Erreur lors de cette opération. Veuillez reessayer!!!`);
                setDisplayErrorMessage(true);
            }
        });
    };


    const initializeForm = () => {
        setRole((prevState: any) => ({
            ...prevState,
            name: '',
        }));
    };

    const submit = () => {
        handleCreateRole!(role!);
    };

    return (
        <>
            <div
                className="modal fade"
                id="rolesmodal"
                tabIndex={-1}
                role="dialog"
                aria-labelledby="addRolemodalTitle"
                aria-hidden="true"
                data-bs-backdrop="static"
                data-bs-keyboard="false"
            >
                <div className="modal-dialog modal-dialog-centered" role="document">
                    <div className="modal-content border-0">
                        <div className="modal-header text-bg-primary">
                            <h6 className="modal-title text-white">Ajouter un rôle</h6>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                data-bs-dismiss="modal"
                                aria-label="Close"
                                onClick={() => {
                                    initializeForm();
                                    setDisplayErrorMessage(false);
                                }}
                            ></button>
                        </div>
                        <div className="modal-body">
                            <div className="notes-box">
                                <div className="notes-content">
                                    <form id="addrolesmodalTitle">
                                        <div className="row">
                                            <div className="col-md-12 mb-3">
                                                <label className="form-label">
                                                    Nom <span style={{ color: "red" }}>*</span>
                                                </label>
                                                <input
                                                    name="name"
                                                    type="text"
                                                    value={role?.name || ""}
                                                    className="form-control"
                                                    required
                                                    onChange={(e) => {
                                                        let val = e.target?.value;
                                                        setRole((prevState: any) => ({ ...prevState, name: val }));
                                                        setErrors(
                                                            validate({
                                                                ...role!,
                                                                name: e.target.value,
                                                            })
                                                        );
                                                    }}
                                                />
                                            </div>
                                            <div className="col-md-12 mb-3">
                                                <div>
                                                    <label className="form-label">Permissions</label>
                                                    <Select
                                                        isMulti
                                                        value={permissions?.map((permission: IPermission) => ({ value: permission.id, label: permission.description })).filter((opt: any) =>
                                                            role?.permissions?.some((r) => r === opt.value)
                                                        )}
                                                        options={permissions?.map((permission: IPermission) => ({ value: permission.id, label: permission.description }))}
                                                        onChange={(option: any) => {
                                                            setRole((prevState: any) => { return { ...prevState, permissions: option?.map((opt: any) => opt.value) } })
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                    {displayErrorMessage && (
                                        <Alerts type="danger" message={errorMessage} />
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <div className="d-flex gap-6">
                                <button
                                    className="btn bg-danger-subtle text-danger"
                                    data-bs-dismiss="modal"
                                    ref={closeDialogRef}
                                    onClick={() => {
                                        initializeForm();
                                        setDisplayErrorMessage(false);
                                    }}
                                >
                                    Annuler
                                </button>
                                <button
                                    id="btn-n-add"
                                    className="btn btn-primary"
                                    onClick={() => submit()}
                                    disabled={status === 'pending' || formIsInvalide()}
                                >
                                    <span className="d-flex align-items-center gap-2">
                                        Soumettre
                                        {status === 'pending' && <Spinners sizeFromProps={1} />}
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default RoleDialog;

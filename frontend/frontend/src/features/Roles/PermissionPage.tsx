import { useEffect, useState, useMemo } from "react";
import DataTable, { TableColumn } from "react-data-table-component";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import Spinners from "../../helpers/Spinners";
import {
    addPermissionAsync, createPermissionAsync,
    createRoleAsync, deleteRoleAsync, getPermissionsAsync,
    getRolesAsync, removePermissionAsync, selectPermissionList,
    selectRoleList, selectRoleStatus
} from "./roleslice";
import { selectAuthUserPermissions } from "../User/userSlice";
import SearchBox from "../../helpers/SearchBox";
import Breadcrumb from "../../helpers/Breadcrumb";
import ButtonGroup from "../../shared/component/ButtonGroup";
import FormModal from "../../shared/component/FormModal";
import ConfirmModal from "../../shared/component/ConfirmModal";
import Toastr from "../../shared/component/Toastr";
import { usePaginationSettings } from "../../helpers/UsePaginationSettings";


const PermissionsPage: React.FC = () => {

    const dispatch = useAppDispatch();
    const roles = useAppSelector(selectRoleList);
    const status = useAppSelector(selectRoleStatus);
    const permissions = useAppSelector(selectPermissionList);
    const authUserPermissions = useAppSelector(selectAuthUserPermissions) ?? [];
    const [loading, setLoading] = useState<boolean>(true);
    const [localRoles, setLocalRoles] = useState<IRole[]>([]);
    const [localPermissions, setLocalPermissions] = useState<IPermission[]>([]);
    const [filteredPermissions, setFilteredPermissions] = useState<IPermission[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [permissionsMatrix, setPermissionsMatrix] = useState<Record<string, Record<string, boolean>>>({});
    const [initialPermissionsMatrix, setInitialPermissionsMatrix] = useState<Record<string, Record<string, boolean>>>({});
    const [isRoleModalOpen, setRoleModalOpen] = useState<boolean>(false);
    const [isPermissionModalOpen, setPermissionModalOpen] = useState<boolean>(false);
    const [isConfirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);
    const [roleToDelete, setRoleToDelete] = useState<IRole>();
    const [showToastr, setShowToastr] = useState<boolean>(false);
    const [toastrTitle, setToastrTitle] = useState<string>("");
    const [toastrMessage, setToastrMessage] = useState<string>("");
    const [toastrType, setToastrType] = useState<'success' | 'info' | 'warning' | 'error' | ''>('');
    const { paginationPerPage, paginationOptions, isPaginationEnabled } = usePaginationSettings(filteredPermissions.length);



    useEffect(() => {
        // Charger les rôles et permissions depuis l'API
        const fetchData = async () => {
            try {
                if (roles.length === 0) {
                    dispatch(getRolesAsync()).then(roleResp => {
                        if (roleResp.meta.requestStatus === 'fulfilled') {
                            const roleList = roleResp.payload as IRole[];
                            setLocalRoles(roleList);

                            if (permissions.length === 0) {
                                dispatch(getPermissionsAsync()).then(permissionResp => {
                                    if (permissionResp.meta.requestStatus === "fulfilled") {
                                        const permissionList = permissionResp.payload as IPermission[];
                                        setLocalPermissions(permissionList);

                                        // Construire la matrice des permissions
                                        const initialMatrix: Record<string, Record<string, boolean>> = {};
                                        roleList.forEach((role) => {
                                            initialMatrix[role.id] = {};
                                            permissionList.forEach((permission) => {
                                                initialMatrix[role.id][permission?.id!] =
                                                    (permission.roles ?? []).some(r => r.id === role.id);
                                            });
                                        });

                                        // Stocker l'état initial et l'état modifiable
                                        setPermissionsMatrix(initialMatrix);
                                        setInitialPermissionsMatrix(initialMatrix);
                                        setLoading(false);
                                    }
                                });
                            }
                        }
                    });
                }
            } catch (error) {
                console.error("Erreur lors du chargement des données", error);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        setLocalRoles(roles);
        setLocalPermissions(permissions)

        const initialMatrix: Record<string, Record<string, boolean>> = {};
        roles?.forEach((role) => {
            initialMatrix[role.id] = {};
            permissions.forEach((permission) => {
                initialMatrix[role.id][permission?.id!] =
                    (permission.roles ?? []).some(r => r.id === role.id);
            });
        });

        // Stocker l'état initial et l'état modifiable
        setPermissionsMatrix(initialMatrix);
        setInitialPermissionsMatrix(initialMatrix);

    }, [roles, permissions])

    useEffect(() => {
        setFilteredPermissions(
            localPermissions.filter((permission) =>
                permission.description.toLowerCase().includes(searchTerm.toLowerCase())
            ).sort((a, b) => a?.order! - b?.order!)
        );
    }, [searchTerm, localPermissions]);

    useEffect(() => {
        if (status === "success" || status === "failed") {
            setLoading(false);
        }
    }, [status]);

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


    const columns = [
        {
            name: "Permissions / Rôles",
            selector: (row: IPermission) => row.description,
            wrap: true
        },
        ...localRoles.map(role => ({
            name: (
                <>
                    {role.name}
                    {/* {authUserPermissions.some((p: any) => p === 'AlloweToDeleteRole') && ( */}
                    <a
                        href="javascript:void(0)"
                        className="text-dark delete ms-2"
                        data-bs-toggle="modal"
                        data-bs-target="#deleteModal"
                        onClick={(e) => {
                            setRoleToDelete(role);
                            setConfirmModalOpen(true);
                        }}
                    >
                        <i className="ti ti-trash fs-2"></i>
                    </a>
                    {/* )} */}
                </>
            ),
            cell: (row: IPermission) => (
                <div className="form-check">
                    <input
                        type="checkbox"
                        className="form-check-input"
                        checked={permissionsMatrix[role.id]?.[row?.id!] || false}
                        onChange={() => handleCheckboxChange(role.id, row?.id!)}
                    // disabled={!authUserPermissions.some((p: any) => p === 'AllowedToUpdateRolePermissions')}
                    />
                </div>

            ),
            center: true
        })),
        {
            // name: "Actions",
            cell: (row: IPermission) => (
                <div>
                    {/* {authUserPermissions.some((p: any) => p === 'AllowedToUpdateRolePermissions') && ( */}
                    <button
                        type="button"
                        className="btn btn-sm bg-primary-subtle text-primary"
                        onClick={() => handleSave(initialPermissionsMatrix)}
                    >
                        <i className="ti ti-device-floppy fs-4"></i>
                    </button>
                    {/* )} */}
                </div>

            ),
            right: true
        }
    ];

    const handleCheckboxChange = (roleId: string, permissionId: string) => {
        setPermissionsMatrix(prevMatrix => ({
            ...prevMatrix,
            [roleId]: {
                ...prevMatrix[roleId],
                [permissionId]: !prevMatrix[roleId]?.[permissionId], // Toggle checkbox
            }
        }));
    };

    const handleSave = async (
        initialPermissionsMatrix: Record<string, Record<string, boolean>>
    ) => {
        const toAdd: { roleName: string; permissionName: string }[] = [];
        const toRemove: { roleName: string; permissionName: string }[] = [];

        for (const roleId in permissionsMatrix) {
            for (const permissionId in permissionsMatrix[roleId]) {
                const wasInitiallyChecked =
                    initialPermissionsMatrix[roleId]?.[permissionId] || false;
                const isNowChecked = permissionsMatrix[roleId][permissionId];

                const role = localRoles.find(r => r.id === roleId);
                const permission = localPermissions.find(p => p.id === permissionId);

                if (!role || !permission) continue;

                if (!wasInitiallyChecked && isNowChecked) {
                    toAdd.push({
                        roleName: role.name,
                        permissionName: permission.name,
                    });
                } else if (wasInitiallyChecked && !isNowChecked) {
                    toRemove.push({
                        roleName: role.name,
                        permissionName: permission.name,
                    });
                }
            }
        }

        try {
            if (toAdd.length > 0) {
                dispatch(addPermissionAsync({ items: toAdd })).then(() => {
                    dispatch(getRolesAsync());
                    dispatch(getPermissionsAsync());
                });
            }

            if (toRemove.length > 0) {
                dispatch(removePermissionAsync({ items: toRemove })).then(() => {
                    dispatch(getRolesAsync());
                    dispatch(getPermissionsAsync());
                });
            }

            console.log("Modifications enregistrées !");
        } catch (error) {
            console.error("Erreur lors de l'enregistrement :", error);
        }
    };

    const handleSearch = (term: string) => {
        setSearchTerm(term);
    }

    // Model de base de toutes les nouvelles fonctions
    const handleCreateRole = async (roleData: ICreateRole): Promise<IResponse> => {
        try {
            const resp = await dispatch(createRoleAsync(roleData!));
            if (resp.meta.requestStatus === 'fulfilled') {
                dispatch(getRolesAsync());
                // message de confirmation en cas de succès
                setToastrTitle('Succès!!!');
                setToastrMessage('Le nouveau rôle a été créer avec succès.');
                setToastrType('success');
                setShowToastr(true);
                return { status: 'Success' };
            } else {
                return { status: 'Failed', message: 'Erreur lors de cette opération. Veuillez réessayer!!!' };
            }

        } catch (error) {
            return { status: 'Failed', message: 'Une erreur inattendue est survenue.' };
        }
    };

    const handleCreatePermission = async (permissionData: IPermission): Promise<IResponse> => {
        try {
            const resp = await dispatch(createPermissionAsync(permissionData!));
            if (resp.meta.requestStatus === 'fulfilled') {
                dispatch(getPermissionsAsync());
                // message de confirmation en cas de succès
                setToastrTitle('Succès!!!');
                setToastrMessage('La nouvelle permission a été créer avec succès.');
                setToastrType('success');
                setShowToastr(true);
                return { status: 'Success' };
            } else {
                return { status: 'Failed', message: 'Erreur lors de cette opération. Veuillez réessayer!!!' };
            }
        } catch (error) {
            // Gestion des erreurs imprévues
            return { status: 'Failed', message: 'Une erreur inattendue est survenue.' };
        }
    };

    const handleConfirm = async (id: string): Promise<IResponse> => {
        try {
            const resp = await dispatch(deleteRoleAsync(id!));
            if (resp.meta.requestStatus === 'fulfilled') {
                dispatch(getRolesAsync());
                setConfirmModalOpen(false);
                // message de confirmation en cas de succès
                setToastrTitle('Succès!!!');
                setToastrMessage(`Le rôle a été supprimé avec succès.`);
                setToastrType('success');
                setShowToastr(true);
                return { status: 'Success' };
            } else {
                return { status: 'Failed', message: 'Erreur lors de cette opération. Veuillez réessayer!!!' };
            }

        } catch (error) {
            // Gestion des erreurs imprévues
            return { status: 'Failed', message: 'Une erreur inattendue est survenue.' };
        }
    };

    const handleCancel = () => {
        setConfirmModalOpen(false);
    };

    const getIButtonGroupMenuItemData = (): IButtonGroupMenuItemData[] => {
        if (authUserPermissions.some((p: any) => p === 'AllowedToCreateRole') && !authUserPermissions.some((p: any) => p === 'AllowedToCreatePermission')) {
            return [{ text: 'Nouveau rôle', dataBsTarget: '#roleModal', dataBsToggle: "modal" }]
        }
        else if (authUserPermissions.some((p: any) => p === 'AllowedToCreatePermission') && !authUserPermissions.some((p: any) => p === 'AllowedToCreateRole')) {
            return [{ text: 'Nouvelle permission', dataBsTarget: '#permissionModal', dataBsToggle: "modal" }]
        }
        return [
            { text: 'Nouveau rôle', dataBsTarget: '#roleModal', dataBsToggle: "modal" },
            { text: 'Nouvelle permission', dataBsTarget: '#permissionModal', dataBsToggle: "modal" }
        ]
    }

    const roleFields: IField[] = [
        { name: "name", label: "Nom", type: "text", required: true },
        {
            name: "permissions",
            label: "Permissions",
            type: "select",
            isMulti: true,
            required: true,
            options: permissions?.map((permission) => ({ label: permission.description, value: permission?.id! }))
        }
    ];

    const permissionFields: IField[] = [
        { name: "name", label: "Nom", type: "text", required: true },
        { name: "description", label: "Description", type: "text", required: true },
        { name: "order", label: "Ordre", type: "number", required: false },
    ];

    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">
                    <div className="row align-items-center">

                        <div className="col-8">
                            <Breadcrumb data={{ icon: { icon: 'ti ti-home', link: '/' }, title: 'Gestion des permissions', levels: [{ text: 'Permissions' }] }} />
                        </div>
                        {/* {authUserPermissions.some((p: any) => p === 'AllowedToCreateRole' || p === 'AllowedToCreatePermission') && ( */}
                        <div className="col-4 d-flex align-items-center justify-content-end">
                            <ButtonGroup
                                data={{
                                    text: 'Ajouter',
                                    type: 'btn-primary',
                                    size: '',
                                    menus: getIButtonGroupMenuItemData()
                                }}
                                onClick={(data) => {
                                    if (data.text === 'Nouveau rôle') {
                                        setRoleModalOpen(true)
                                    }
                                    else if (data.text === 'Nouvelle permission') {
                                        setPermissionModalOpen(true)
                                    }
                                }}
                            />
                        </div>
                        {/* )} */}
                    </div>
                    {loading ? (
                        <div className="spinner-center">
                            <Spinners sizeFromProps={5} />
                        </div>
                    ) : (
                        <div className="card card-body mt-5">
                            <SearchBox filterText={searchTerm} onSearch={handleSearch} placeholder="Rechercher une permission..." />
                            <DataTable
                                columns={columns}
                                data={filteredPermissions}
                                pagination={isPaginationEnabled}
                                paginationPerPage={paginationPerPage}
                                paginationRowsPerPageOptions={paginationOptions}
                            />
                        </div>
                    )}
                </div>
            </div>
            <FormModal
                title="Ajouter un nouveau rôle"
                fields={roleFields}
                isOpen={isRoleModalOpen}
                id="roleModal"
                onClose={() => setRoleModalOpen(false)}
                onSubmit={(data) => handleCreateRole({ name: data.name, permissions: data.permissions })}
            />
            <FormModal
                title="Ajouter une nouvelle permission"
                fields={permissionFields}
                isOpen={isPermissionModalOpen}
                id="permissionModal"
                onClose={() => setPermissionModalOpen(false)}
                onSubmit={(data) => handleCreatePermission(data)}
            />
            <ConfirmModal
                title="Confirmation"
                message={`Êtes-vous sûr de vouloir supprimer ce rôle: ${roleToDelete?.name}`}
                isOpen={isConfirmModalOpen}
                id="deleteModal"
                onConfirm={() => handleConfirm(roleToDelete?.id!)}
                onCancel={handleCancel}
            />
            <Toastr
                title={toastrTitle}
                message={toastrMessage}
                type={toastrType}
                showToastr={showToastr}
            />
        </>
    )

};

export default PermissionsPage;
import { useEffect, useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import Spinners from "../../helpers/Spinners";
import { getRolesAsync, selectRoleList } from "../Roles/roleslice";
import {
    createUserAsync, deleteUserAsync, getUsersAsync, selectAuthUserPermissions,
    selectUserList, selectUserStatus, updateUserAsync
} from "./userSlice";
import SearchBox from "../../helpers/SearchBox";
import DataTable from "react-data-table-component";
import Breadcrumb from "../../helpers/Breadcrumb";
import Button from "../../shared/component/Button";
import FormModal from "../../shared/component/FormModal";
import ConfirmModal from "../../shared/component/ConfirmModal";
import Toastr from "../../shared/component/Toastr";
import { usePaginationSettings } from "../../helpers/UsePaginationSettings";

export function UsersPage() {
    const dispatch = useAppDispatch();
    const users = useAppSelector(selectUserList);
    const roles = useAppSelector(selectRoleList);
    const status = useAppSelector(selectUserStatus);
    const authUserPermissions = useAppSelector(selectAuthUserPermissions);
    const [actionType, setActionType] = useState<string>("");
    const [selectedUser, setSelectedUser] = useState<IUser>();
    const [loading, setLoading] = useState<boolean>(true);
    const [filteredUsers, setFilteredUsers] = useState<IUser[]>(users);
    const [filterText, setFilterText] = useState<string>("");
    const [isModalOpen, setModalOpen] = useState<boolean>(false);
    const [isEditModalOpen, setEditModalOpen] = useState<boolean>(false);
    const [isConfirmModalOpen, setConfirmModalOpen] = useState<boolean>(false);
    const [showToastr, setShowToastr] = useState<boolean>(false);
    const [toastrTitle, setToastrTitle] = useState<string>("");
    const [toastrMessage, setToastrMessage] = useState<string>("");
    const [toastrType, setToastrType] = useState<'success' | 'info' | 'warning' | 'error' | ''>('');
    const { paginationPerPage, paginationOptions, isPaginationEnabled } = usePaginationSettings(filteredUsers!.length);

    const fields: IField[] = [
        { name: "firstName", label: "Prénom", type: "text", required: true },
        { name: "lastName", label: "Nom", type: "text", required: true },
        { name: "email", label: "Email", type: "email", required: true },
        { name: "phoneNumber1", label: "Télépnone N°1", type: "tel", required: true },
        { name: "phoneNumber2", label: "Télépnone N°2", type: "tel", required: false },
        { name: "address", label: "Adresse", type: "text", required: true },
        { name: "password", label: "Mot de passe", type: "password", required: true },
        {
            name: "confirmedPassword", label: "Confirmé le mot de passe", type: "password",
            required: true,
            validate: (value, values) => value === values.password || "Les mots de passe ne correspondent pas"

        },
        {
            name: "roles",
            label: "Rôles",
            type: "select",
            isMulti: true,
            required: true,
            options: roles?.map((role) => ({ label: role.name, value: role.id }))
        }
    ];

    const editFields: IField[] = [
        { name: "firstName", label: "Prénom", type: "text", required: true },
        { name: "lastName", label: "Nom", type: "text", required: true },
        { name: "email", label: "Email", type: "email", required: true },
        { name: "phoneNumber1", label: "Télépnone N°1", type: "tel", required: true },
        { name: "phoneNumber2", label: "Télépnone N°2", type: "tel", required: false },
        { name: "address", label: "Adresse", type: "text", required: true },
        {
            name: "roles",
            label: "Rôles",
            type: "select",
            isMulti: true,
            required: true,
            options: roles?.map((role) => ({ label: role.name, value: role.id }))
        }
    ];

    let deleteUserModalData: IModalData = {
        title: 'Supprimer un utilisateur',
        content: 'Êtes-vous sûr de vouloir supprimer cet utlisateur'
    }

    useEffect(() => {
        if (roles && roles.length === 0) {
            dispatch(getRolesAsync());
        }
        if (users && users.length === 0) {
            dispatch(getUsersAsync());
        }
    }, []);

    useEffect(() => {
        if (status === "success") {
            setLoading(false);
        }
        if (status === "failed" && loading === true) {
            setLoading(false);
        }
    }, [status]);

    useEffect(() => {
        setFilteredUsers(users);
    }, [users]);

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

    const columns = useMemo(
        () => [
            {
                name: "Prénom",
                selector: (row: any) => row.firstName,
                sortable: true,
                wrap: true,
            },
            {
                name: "Nom",
                selector: (row: any) => row.lastName,
                sortable: true,
                wrap: true,
            },
            {
                name: "Email",
                selector: (row: any) => row.email,
                sortable: true,
                wrap: true,
            },
            {
                name: "Rôles",
                sortable: true,
                wrap: true,
                cell: (row: any) => (
                    <div className="flex gap-2">
                        {row.roles?.map((role: any, r_index: any) => (
                            <div className="tag" key={"r" + r_index}>
                                {role.name}
                            </div>
                        ))}
                    </div>
                ),
            },
            {
                ignoreRowClick: true,
                allowOverflow: true,
                button: true,
                wrap: true,
                right: true,
                cell: (row: IUser) => (
                    <div className="action-btn">
                        {/* {authUserPermissions.some((p: any) => p === 'AllowedToUpdateUser') && ( */}
                        <a
                            href="javascript:void(0)"
                            className="text-dark edit"
                            data-bs-toggle="modal"
                            data-bs-target="#editModal"
                            onClick={(e) => {
                                setSelectedUser(row);           // Sélectionner l'utilisateur
                                setEditModalOpen(true);
                            }}
                        >
                            <i className="ti ti-pencil fs-5"></i>
                        </a>
                        {/* )} */}
                        {/* {authUserPermissions.some((p: any) => p === 'AllowedToDeleteUser') && ( */}
                        <a
                            href="javascript:void(0)"
                            className="text-dark delete ms-2"
                            data-bs-toggle="modal"
                            data-bs-target="#deleteModal"
                            onClick={(e) => {
                                setConfirmModalOpen(true);
                                setSelectedUser(row);
                            }}
                        >
                            <i className="ti ti-trash fs-5"></i>
                        </a>
                        {/* )} */}
                    </div>
                ),
            },
        ],
        []
    );

    // Model de base de toutes les nouvelles fonctions
    const handleCreateUser = async (userData: IUserCreateEditData): Promise<IResponse> => {
        if (userData.password !== userData.confirmedPassword) {
            setToastrTitle('Erreur');
            setToastrMessage('Les mots de passe ne correspondent pas.');
            setToastrType('error');
            setShowToastr(true);
            return { status: 'Failed', message: 'Les mots de passe ne correspondent pas' };
        }

        try {
            const resp = await dispatch(createUserAsync(userData!));
            if (resp.meta.requestStatus === 'fulfilled') {
                dispatch(getUsersAsync());
                // message de confirmation en cas de succès
                setToastrTitle('Succès!!!');
                setToastrMessage('Le nouvel utilisateur a été créer avec succès.');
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

    // Model de base de toutes les nouvelles fonctions
    const handleUpdateUser = async (
        userData: IUserCreateEditData
    ): Promise<IResponse> => {
        try {
            const resp = await dispatch(
                updateUserAsync({
                    userId: userData.id!,   // ✅ EXTRACT userId
                    data: userData         // ✅ PASS payload
                })
            );

            if (resp.meta.requestStatus === "fulfilled") {
                dispatch(getUsersAsync());

                setToastrTitle("Succès !!!");
                setToastrMessage(
                    "Les informations de l'utilisateur ont été enregistrées avec succès."
                );
                setToastrType("success");
                setShowToastr(true);

                return { status: "Success" };
            }

            return {
                status: "Failed",
                message: "Erreur lors de cette opération. Veuillez réessayer !!!",
            };
        } catch {
            return {
                status: "Failed",
                message: "Une erreur inattendue est survenue.",
            };
        }
    };

    const handleSearchUsers = (term: string) => {
        setFilterText(term);
        const lowerCaseTerm = String(term).toLowerCase();
        const filteredResults = users.filter((item: any) =>
            Object.values(item).some(
                (value) => value && String(value).toLowerCase().includes(lowerCaseTerm)
            )
        );
        setFilteredUsers(filteredResults);
    };

    const handleConfirm = async (id: string): Promise<IResponse> => {
        try {
            const resp = await dispatch(deleteUserAsync(id!));
            if (resp.meta.requestStatus === 'fulfilled') {
                dispatch(getUsersAsync());
                setConfirmModalOpen(false);
                // message de confirmation en cas de succès
                setToastrTitle('Succès!!!');
                setToastrMessage(`L'utilisateur a été supprimé avec succès.`);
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

    const handleCancel = () => {
        setConfirmModalOpen(false);
    };


    return (
        <>
            <div className="container-fluid">
                <div className="page-titles mb-5">
                    <div className="row align-items-center">

                        <div className="col-8">
                            <Breadcrumb data={{ icon: { icon: 'ti ti-home', link: '/' }, title: 'Liste des utilisateurs', levels: [{ text: 'Utilisateurs' }] }} />
                        </div>
                        {/* {authUserPermissions.some((p: any) => p === 'AllowedToCreateUser') && ( */}
                        <div className="col-4 d-flex align-items-center justify-content-end">
                            <Button
                                data={{
                                    text: 'Ajouter',
                                    type: "btn-primary",
                                    size: "",
                                    dataBsTarget: '#modal',
                                    dataBsToggle: "modal",
                                    icon: 'ti ti-plus'
                                }}
                                onClick={(e) => setModalOpen(true)}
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
                            <SearchBox filterText={filterText} onSearch={handleSearchUsers} placeholder="Rechercher un utilisateur..." />
                            <div>
                                <DataTable
                                    columns={columns}
                                    data={filteredUsers!}
                                    striped={true}
                                    pagination={isPaginationEnabled}
                                    paginationPerPage={paginationPerPage}
                                    paginationRowsPerPageOptions={paginationOptions}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <FormModal
                title="Ajouter un nouvel utilisateur"
                fields={fields}
                isOpen={isModalOpen}
                id="modal"
                onClose={() => setModalOpen(false)}
                onSubmit={(data) => handleCreateUser(data)}
            />
            <FormModal
                title="Modifier un utilisateur"
                fields={editFields}
                isOpen={isEditModalOpen}
                id="editModal"
                onClose={() => setEditModalOpen(false)}
                onSubmit={(data) => handleUpdateUser(data)}
                initialData={{
                    ...selectedUser,
                    roles: selectedUser?.roles?.map((role: any) => role.id) || []  // Évite les erreurs si `roles` est vide
                }}
            />
            <ConfirmModal
                title="Confirmation"
                message={`Êtes-vous sûr de vouloir supprimer cet utilisateur: ${selectedUser?.firstName} ${selectedUser?.lastName}`}
                isOpen={isConfirmModalOpen}
                id="deleteModal"
                onConfirm={() => handleConfirm(selectedUser?.id!)}
                onCancel={handleCancel}
            />
            <Toastr
                title={toastrTitle}
                message={toastrMessage}
                type={toastrType}
                showToastr={showToastr}
            />
        </>
    );
}

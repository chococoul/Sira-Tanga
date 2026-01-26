import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import Button from "./Button";
import SearchBox from "../../helpers/SearchBox";
import { usePaginationSettings } from "../../helpers/UsePaginationSettings";


interface Item {
    id?: string;
    name?: string;
    [key: string]: any;
}

interface ListingPageProps {
    title?: string;
    data: Item[];
    columns: any[];
    onAdd?: () => void;
    modalTarget?: string;
    filterText?: string;
    onSearch?: (term: string) => void;
    addButtonPermission?: boolean;
    filterComponent?: React.ReactNode;
    exportComponent?: React.ReactNode;
    showHeaderActions?: boolean;
}

function ListingPage({
    title,
    data,
    columns,
    onAdd,
    modalTarget,
    filterText,
    onSearch,
    addButtonPermission,
    filterComponent,
    exportComponent,
    showHeaderActions = true
}: ListingPageProps) {
    const { paginationPerPage, paginationOptions, isPaginationEnabled } = usePaginationSettings(data?.length);

    return (
        <div className="container-fluid">
            <div className="page-titles mb-5">
                <div className="row">
                    {title && (
                        <div className="col-md-8">
                            <h2 className="mb-0 fw-bold">{title}</h2>
                        </div>
                    )}


                    {!filterComponent && (
                        <div className={`${title ? 'col-md-4' : 'col-md-12'} d-flex justify-content-end`}>
                            {exportComponent && (
                                <div className="me-2">
                                    {exportComponent}
                                </div>
                            )}
                            {addButtonPermission && (
                                <Button
                                    data={{
                                        text: "Ajouter",
                                        type: "btn-primary",
                                        size: "",
                                        dataBsTarget: modalTarget!,
                                        dataBsToggle: "modal",
                                        icon: "ti ti-plus",
                                    }}
                                    onClick={onAdd}
                                />
                            )}

                        </div>
                    )}
                </div>


                {(onSearch) && (
                    <SearchBox
                        filterText={filterText || ""}
                        onSearch={onSearch}
                        placeholder="Rechercher..."
                    />
                )}
                {filterComponent && (
                    <div className="d-flex align-items-start justify-content-between gap-3 my-4">
                        <div className="flex-grow-1">

                            {filterComponent}


                        </div>
                        <div className="d-flex align-items-center  gap-2">
                            {/* Export */}
                            {exportComponent && (
                                <div className="">
                                    {exportComponent}
                                </div>
                            )}

                            {addButtonPermission && (
                                <Button
                                    data={{
                                        text: "Ajouter",
                                        type: "btn-primary",
                                        size: "",
                                        dataBsTarget: modalTarget,
                                        dataBsToggle: "modal",
                                        icon: "ti ti-plus",
                                    }}
                                    onClick={onAdd}
                                />
                            )}
                        </div>
                    </div>
                )}


                <DataTable columns={columns} data={data as Item[]}
                    pagination={isPaginationEnabled}
                    paginationPerPage={paginationPerPage}
                    paginationRowsPerPageOptions={paginationOptions}
                    striped
                />
            </div>
        </div>
    );
}
export default ListingPage;

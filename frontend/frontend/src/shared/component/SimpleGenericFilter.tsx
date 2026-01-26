import { useState } from "react";
import { GenericFilterTable } from "./GenericFilter";
import { FilterEditor } from "./FilterEditor";

interface DateRange {
    start: string;
    end: string;
}

interface FilterTerm {
    key: string;
    value: string | DateRange | string;
}

interface ColumnConfig {
    label?: string;
    value: string;
    fieldType: "string" | "number" | "date" | "select";
    options?: { label: string; value?: string }[];
    isMulti?: boolean
}

interface DerivedField<T> {
    fieldType: ColumnConfig['fieldType'];
    options?: { label: string; value: string }[];
    getter: (row: T) => any;
}


interface GenericFilterComponentProps<T> {
    data: T[];
    columns: string[];
    columnDescription?: Record<string, string>;
    filterData: ColumnConfig[];
    onFilteredDataChange: (filtered: T[]) => void;
    options?: { valueMapper?: Record<string, (row: T) => string> }
}

export function GenericFilterComponent<T extends object>({
    data,
    columns,
    columnDescription,
    filterData,
    onFilteredDataChange,
    options
}: GenericFilterComponentProps<T>) {
    const [filters, setFilters] = useState<FilterTerm[]>([]);
    const [activeFilterKeys, setActiveFilterKeys] = useState<string[]>([]);
    const [lastSelected, setLastSelected] = useState<string | null>(null);
    const [tempValue, setTempValue] = useState<string | DateRange>("");
    const { valueMapper } = options || {};
    const [isConfiguringFilter, setIsConfiguringFilter] = useState<boolean>(false);


    function getNestedValue(obj: any, path: string): any {
        return path.split('.').reduce((acc, key) => {
            if (acc === null || acc === undefined) return undefined;
            return acc[key];
        }, obj);
    }



    const applyFilter = () => {
        if (!lastSelected) return;

        const newFilters = [
            ...filters.filter(f => f.key !== lastSelected),
            { key: lastSelected, value: tempValue }
        ];
        setFilters(newFilters);
        setActiveFilterKeys(newFilters.map(f => f.key));
        setLastSelected(null);
        setIsConfiguringFilter(false);
        setTempValue("");
        if (!tempValue || (typeof tempValue === 'string' && tempValue.trim() === '')) {
            onFilteredDataChange(data);
            return;
        }

        const filteredData = data.filter(item => {
            const passesAllFilters = newFilters.every(f => {
                const val = valueMapper?.[f.key]?.(item) ?? getNestedValue(item, f.key);
                const col = filterData.find(c => c.value === f.key);
                if (val === undefined || val === null) {
                    return false;
                }
                // if (typeof f.value === "object" && "start" in f.value && "end" in f.value) {
                //     const itemDate = new Date(String(val));
                //     const result = itemDate >= new Date(f.value.start) && itemDate <= new Date(f.value.end);
                //     return result;
                // }
                // Inside applyFilter, update the date range filter section:
                if (typeof f.value === "object" && "start" in f.value && "end" in f.value) {
                    // Format dates properly for comparison
                    const formatDateForComparison = (dateStr: string): Date => {
                        if (!dateStr) return new Date(0);
                        try {
                            // Handle dd/mm/yyyy format
                            if (dateStr.includes('/')) {
                                const [day, month, year] = dateStr.split('/').map(Number);
                                return new Date(year, month - 1, day);
                            }
                            return new Date(dateStr);
                        } catch (e) {
                            return new Date(0);
                        }
                    };

                    const itemDate = new Date(String(val));
                    const startDate = formatDateForComparison(f.value.start);
                    const endDate = formatDateForComparison(f.value.end);
                    const result = itemDate >= startDate && itemDate <= endDate;
                    return result;
                }
                if (col?.fieldType === "select") {
                    if (Array.isArray(f.value)) {
                        const result = f.value.some(filterVal =>
                            String(val).trim() === String(filterVal).trim()
                        );
                        return result;
                    }
                    const result = String(val).trim() === String(f.value).trim();
                    return result;
                }
                if (Array.isArray(val) && val.length > 0) {
                    if (Array.isArray(f.value)) {
                        const result = f.value.some(filterVal =>
                            val.some(v => String(v.id || v.value || v).trim() === String(filterVal).trim())
                        );
                        return result;
                    } else {
                        const result = val.some(v => String(v.id || v.value || v).trim() === String(f.value).trim());
                        return result;
                    }
                }
                const result = String(val).trim().toLowerCase() === String(f.value).trim().toLowerCase();
                return result;
            });
            return passesAllFilters;
        });
        onFilteredDataChange(filteredData);
    };

    const getLabel = (f: FilterTerm): string => {
        const col = filterData.find(c => c.value === f.key);

        if (!col) return String(f.value);

        if (col.fieldType === "select" && col.options) {
            if (Array.isArray(f.value)) {
                const labels = f.value
                    .map(v => col.options?.find(o => o.value === v)?.label)
                    .filter(Boolean);
                return labels.join(", ");
            } else {
                const option = col.options.find(o => o.value === f.value);
                return option ? option.label : String(f.value);
            }
        }

        if (typeof f.value === "object" && "start" in f.value && "end" in f.value) {
            const formatDate = (dateStr: string): string => {
                if (!dateStr) return "";
                try {
                    const date = new Date(dateStr);
                    const day = String(date.getDate()).padStart(2, '0');
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const year = date.getFullYear();
                    return `${day}/${month}/${year}`;
                } catch (e) {
                    return dateStr;
                }
            };

            const startFormatted = formatDate(f.value.start);
            const endFormatted = formatDate(f.value.end);

            return `${startFormatted} - ${endFormatted}`;
        }

        return String(f.value);
    };

    return (
        <div className="d-flex flex-column">
            <div className="row">

                <div className="col-9">
                    {filters.length > 0 && (
                        <div className="d-flex flex-wrap ">
                            {filters.map(f => (
                                <span
                                    key={f.key}
                                    className={`badge d-flex align-items-center gap-1 px-2 py-1 me-1 mb-2 ${activeFilterKeys.includes(f.key) ? 'mb-1 badge text-bg-light' : 'bg-info-subtle text-info'}`}

                                >
                                    <span style={{
                                        fontWeight: 900,
                                        color: 'black',
                                        fontSize: '0.95rem'
                                    }}
                                    >
                                        {columnDescription?.[f.key] || f.key}:
                                    </span>
                                    <span>
                                        {getLabel(f)}
                                    </span>
                                    <button
                                        type="button"
                                        className="btn-close btn-close-sm"
                                        onClick={() => {
                                            const newFilters = filters.filter(fl => fl.key !== f.key);
                                            setFilters(newFilters);
                                            setActiveFilterKeys(newFilters.map(fl => fl.key));
                                            setIsConfiguringFilter(false);
                                            if (newFilters.length === 0) {
                                                onFilteredDataChange(data);
                                                return;
                                            }
                                            const filteredData = data.filter(item => {
                                                const passesAllFilters = newFilters.every(fl => {
                                                    const val = valueMapper?.[fl.key]?.(item) ?? getNestedValue(item, fl.key);
                                                    if (val === undefined || val === null) {
                                                        return false;
                                                    }

                                                    // In the badge close button onClick, update the date comparison:
                                                    if (typeof fl.value === "object" && "start" in fl.value) {
                                                        const formatDateForComparison = (dateStr: string): Date => {
                                                            if (!dateStr) return new Date(0);
                                                            try {
                                                                if (dateStr.includes('/')) {
                                                                    const [day, month, year] = dateStr.split('/').map(Number);
                                                                    return new Date(year, month - 1, day);
                                                                }
                                                                return new Date(dateStr);
                                                            } catch (e) {
                                                                return new Date(0);
                                                            }
                                                        };

                                                        const d = new Date(String(val));
                                                        const startDate = formatDateForComparison(fl.value.start);
                                                        const endDate = formatDateForComparison(fl.value.end);
                                                        const result = (d >= startDate && d <= endDate);
                                                        return result;
                                                    }
                                                    const result = String(val).trim().toLowerCase() === String(fl.value).trim().toLowerCase();
                                                    return result;
                                                });
                                                const itemIdentifier = getNestedValue(item, 'name') || getNestedValue(item, 'id') || 'unnamed';
                                                return passesAllFilters;
                                            });
                                            onFilteredDataChange(filteredData);
                                        }}
                                    />
                                </span>
                            ))}
                        </div>
                    )}


                </div>
                <div className="col-3 d-flex align-items-start justify-content-end">
                    <GenericFilterTable
                        data={data}
                        columns={columns}
                        columnDescription={columnDescription}
                        filters={filters}
                        activeFilterKeys={activeFilterKeys}
                        onFilteredDataChange={onFilteredDataChange}
                        onActiveColumnsChange={(cols, last, isAdded) => {
                            setActiveFilterKeys(cols);
                            setIsConfiguringFilter(isAdded);
                            if (isAdded) {
                                setLastSelected(last);
                                const firstVal = getNestedValue(data[0], last as string);
                                setTempValue(
                                    typeof firstVal === "object"
                                        ? { start: "", end: "" }
                                        : ""
                                );
                            } else {
                                setFilters(prev => prev.filter(f => f.key !== last));
                                setLastSelected(null);
                                setIsConfiguringFilter(false);
                            }
                        }}
                        isConfiguringFilter={isConfiguringFilter}
                    />

                </div>
            </div>

            <div className="row">
                <div className="col-1"></div>
                <div className="col-11 d-flex align-items-center justify-content-end">

                    <div>
                        {lastSelected && (
                            <FilterEditor
                                selectedKey={lastSelected}
                                value={tempValue}
                                filterData={filterData}
                                onChange={setTempValue}
                                onApply={applyFilter}
                            />
                        )}
                    </div>
                </div>
            </div>

        </div>
    );

}


export function generateFilters<T extends object>(data: T[]): ColumnConfig[] {
    if (!data || data.length === 0) return [];

    const sample = data[0];
    const filters: ColumnConfig[] = [];

    Object.keys(sample).forEach(key => {
        const value = (sample as any)[key];

        if (key === "categories") {
            const categoryMap = new Map<string, string>();
            data.forEach((item: any) => {
                (item.categories || []).forEach((c: any) => {
                    if (c.id && !categoryMap.has(c.id)) categoryMap.set(c.id, c.name);
                });
            });
            filters.push({
                value: key,
                label: "Categories",
                fieldType: "select",
                options: Array.from(categoryMap, ([value, label]) => ({ value, label })),
                isMulti: true
            });
            return;
        }

        if (key === "type") {
            filters.push({
                value: key,
                label: "Type",
                fieldType: "select",
                options: [
                    { label: 'Individuel', value: 'Individual' },
                    { label: 'Entreprise', value: 'Company' }
                ]
            });
            return;
        }
        if (key === "status") {
            filters.push({
                value: key,
                label: "Status",
                fieldType: "select",
                options: [
                    { label: 'En cours de création', value: 'Draft' },
                    { label: 'Validée', value: 'Confirmed' },
                    { label: 'Envoyée (mais pas encore livrée)', value: 'Shipped' },
                    { label: 'Livrée', value: 'Delivered' },
                    { label: 'Annulée', value: 'Cancelled' }
                ]
            });
            return;
        }

        if (value && typeof value === "object" && !Array.isArray(value)) {
            Object.keys(value).forEach(nestedKey => {
                const nestedVal = (value as any)[nestedKey];
                if (nestedVal !== undefined && nestedVal !== null) {
                    let fieldType: ColumnConfig['fieldType'] = "string";
                    let options: { label: string; value: string }[] | undefined;

                    if (nestedKey.toLowerCase().includes("id") || nestedKey.toLowerCase().includes("name")) {
                        fieldType = "select";
                        const optionMap = new Map<string, string>();
                        data.forEach(item => {
                            const nestedObj = (item as any)[key];
                            if (nestedObj && nestedObj[nestedKey] !== undefined && nestedObj[nestedKey] !== null) {
                                const valStr = String(nestedObj[nestedKey]);
                                if (!optionMap.has(valStr)) optionMap.set(valStr, valStr);
                            }
                        });
                        options = Array.from(optionMap, ([value, label]) => ({ value, label }));
                    }


                    let friendlyLabel = nestedKey;
                    if (key.toLowerCase() === "responsible" && nestedKey.toLowerCase() === "fullname") friendlyLabel = "Responsable";
                    if (key.toLowerCase() === "location" && nestedKey.toLowerCase() === "name") friendlyLabel = "Localisation";

                    filters.push({
                        value: `${key}.${nestedKey}`,

                        label: friendlyLabel,
                        fieldType,
                        options
                    });
                }
            });
            return;
        }


        let fieldType: ColumnConfig['fieldType'] = "string";
        let options: { label: string; value: string }[] | undefined;

        if (typeof value === "number") fieldType = "number";
        if (value instanceof Date || key.toLowerCase().includes("date")) fieldType = "date";


        let label = key;
        switch (key) {
            case 'company': label = 'Entreprise'; break;
            case 'brand': label = 'Marque'; break;
            case 'serialNumber': label = 'N° de série'; break;
            case 'number': label = 'Numéro'; break;
            case 'identifier': label = 'Identifiant'; break;
        }

        filters.push({
            value: key,
            label,
            fieldType,
            options
        });
    });

    return filters;
}


import { useCallback, useEffect, useState } from "react";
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
    isMulti?: boolean;
    filterMode?: 'AND' | 'OR';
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
    const [internalFiltered, setInternalFiltered] = useState<T[]>(data);

    const pushFilteredToParent = useCallback(() => {
        onFilteredDataChange(internalFiltered);
    }, [internalFiltered, onFilteredDataChange]);
    // 🔥 Toujours resynchroniser quand la data réelle change
    useEffect(() => {
        setInternalFiltered(data);
    }, [data]);

    useEffect(() => {
        if (filters.length === 0) {
            setInternalFiltered(data);
            onFilteredDataChange(data);
            return;
        }

        // Réapplique les filtres automatiquement
        const filtered = data.filter(item =>
            filters.every(f => {
                const rawVal = valueMapper?.[f.key]?.(item) ?? getNestedValue(item, f.key);

                // --- même logique que applyFilter ---
                if (typeof f.value === "object" && "start" in f.value) {
                    const d = new Date(String(rawVal));
                    const start = new Date(f.value.start);
                    const end = new Date(f.value.end);
                    return d >= start && d <= end;
                }

                if (Array.isArray(f.value)) {
                    return f.value.includes(String(rawVal));
                }

                return String(rawVal).trim().toLowerCase() === String(f.value).trim().toLowerCase();
            })
        );

        setInternalFiltered(filtered);
        onFilteredDataChange(filtered);
    }, [filters, data]);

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
        if (!tempValue && typeof tempValue !== "string") {
            setInternalFiltered(data);
            onFilteredDataChange(data);
            return;
        }
        const filteredData = data.filter(item => {
            const passesAllFilters = newFilters.every((f: any) => {
                // const val = valueMapper?.[f.key]?.(item) ?? getNestedValue(item, f.key);
                const rawVal = valueMapper?.[f.key]?.(item) ?? getNestedValue(item, f.key);
                let val = rawVal;
                const col = filterData.find(c => c.value === f.key);

                if (col?.fieldType === "select" && rawVal != null) {
                    val = String(rawVal);
                }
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

                if (f.key === "accountTypeNormalized") {
                }
                // Dans applyFilter, la partie select doit utiliser filterMode
                if (col?.fieldType === "select") {
                    if (Array.isArray(f.value)) {
                        // FORCER la logique OU pour les catégories
                        if (f.key === 'categories') {
                            // Logique OU pour les catégories
                            if (Array.isArray(val)) {
                                // Si val est un tableau (plusieurs catégories)
                                const result = f.value.some((filterVal: any) =>
                                    val.some((v: any) => String(v).trim() === String(filterVal).trim())
                                );
                                return result;
                            } else {
                                // Si val est une string (join avec '||')
                                const categories = val.split('||');
                                const result = f.value.some((filterVal: any) =>
                                    categories.includes(String(filterVal).trim())
                                );
                                return result;
                            }
                        } else {
                            // Logique AND pour les autres selects
                            const result = f.value.every((filterVal: any) =>
                                String(val).trim() === String(filterVal).trim()
                            );
                            return result;
                        }
                    }
                    // Cas d'une seule valeur sélectionnée
                    const result = String(val).trim() === String(f.value).trim();
                    return result;
                }
                if (Array.isArray(val) && val.length > 0) {
                    if (Array.isArray(f.value)) {
                        const result = f.value.some((filterVal: any) =>
                            val.some((v: any) => String(v.id || v.value || v).trim() === String(filterVal).trim())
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
        setInternalFiltered(filteredData)
        onFilteredDataChange(filteredData);
        setTempValue("");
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
                                                setInternalFiltered(data);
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
                                            setInternalFiltered(filteredData)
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
                        filterData={filterData}
                        columnDescription={columnDescription}
                        filters={filters}
                        activeFilterKeys={activeFilterKeys}
                        onFilteredDataChange={onFilteredDataChange}
                        // onActiveColumnsChange={(cols, last, isAdded) => {
                        //     setActiveFilterKeys(cols);
                        //     setIsConfiguringFilter(isAdded);
                        //     if (isAdded) {
                        //         setLastSelected(last);
                        //         const firstVal = getNestedValue(data[0], last as string);
                        //         setTempValue(
                        //             typeof firstVal === "object"
                        //                 ? { start: "", end: "" }
                        //                 : ""
                        //         );
                        //     } else {
                        //         setFilters(prev => prev.filter(f => f.key !== last));
                        //         setLastSelected(null);
                        //         setIsConfiguringFilter(false);
                        //     }
                        // }}
                        onActiveColumnsChange={(cols, last, isAdded) => {
                            setActiveFilterKeys(cols);
                            setIsConfiguringFilter(isAdded);

                            if (isAdded) {
                                // 1) éviter crash si data est vide
                                const firstRow = data.length > 0 ? data[0] : null;
                                const firstVal = firstRow ? getNestedValue(firstRow, last as string) : "";

                                setLastSelected(last);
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
                        valueMapper={valueMapper}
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


export function generateFilters<T extends object>(
    data: T[],
    derivedFields?: Record<string, {
        label: string;
        fieldType: ColumnConfig['fieldType'];
        options?: { label: string; value: string }[];
        isMulti?: boolean;
        valueExtractor?: (data: T[]) => { label: string; value: string }[];

    }>,
    overrides?: Partial<Record<string, ColumnConfig>
    >): ColumnConfig[] {
    if (!data || data.length === 0) return [];

    const sample = data[0];
    const filters: ColumnConfig[] = [];

    Object.keys(sample).forEach(key => {
        const value = (sample as any)[key];
        if (overrides && overrides[key]) {
            filters.push({ ...overrides[key]!, value: key });
            return;
        }

        if (key === "categories") {

            const categoryNames = new Set<string>();
            data.forEach((item: any) => {
                (item.categories || []).forEach((c: any) => {
                    if (c.name) {
                        categoryNames.add(c.name.trim());
                    }
                });
            });
            filters.push({
                value: key,
                label: "Categories",
                fieldType: "select",
                options: Array.from(categoryNames).map(name => ({
                    value: name,  // Maintenant value = name
                    label: name
                })),
                isMulti: true,
                filterMode: 'OR'  // Ajoutez ceci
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

    //  derived field filters with automatic option generation
    if (derivedFields) {
        Object.entries(derivedFields).forEach(([key, config]) => {
            let options = config.options;

            // If no options provided but valueExtractor exists, generate options from data
            if (!options && config.valueExtractor) {
                options = config.valueExtractor(data);
            }

            // For select fields without options, try to extract unique values from data
            if (!options && config.fieldType === "select" && data.length > 0) {
                const valueSet = new Set<string>();
                data.forEach(item => {
                    const val = (item as any)[key];
                    if (val !== undefined && val !== null) {
                        valueSet.add(String(val));
                    }
                });
                options = Array.from(valueSet).map(v => ({ value: v, label: v }));
            }

            filters.push({
                value: key,
                label: config.label,
                fieldType: config.fieldType,
                options,
                isMulti: config.isMulti
            });
        });
    }
    return filters;
}


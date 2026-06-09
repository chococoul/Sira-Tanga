import { useState, useMemo, useEffect, useRef } from "react"

interface GenericFilterTableProps<T> {
    data: T[];
    columns: string[];
    filterData: ColumnConfig[]
    onFilteredDataChange?: (filtered: T[]) => void;
    onActiveColumnsChange?: (activeCols: string[], lastSelected: string, isAdded: boolean) => void;
    filters?: FilterTerm[];
    columnDescription?: Record<string, string>,
    activeFilterKeys?: string[];
    isConfiguringFilter?: boolean; // Add this prop
    valueMapper?: Record<string, (row: T) => string>;
}

export function GenericFilterTable<T extends object>({
    data,
    columns,
    filterData,
    onFilteredDataChange,
    onActiveColumnsChange,
    columnDescription,
    filters = [],
    activeFilterKeys: activeFilterKeysProp = [],
    isConfiguringFilter = false, // Default to false
    valueMapper
}: GenericFilterTableProps<T>) {
    const [activeFilterKeys, setActiveFilterKeys] = useState<string[]>(activeFilterKeysProp);
    const [pendingSelection, setPendingSelection] = useState<string | null>(null);

    const onFilteredRef = useRef(onFilteredDataChange);
    // useEffect(() => {
    //     onFilteredRef.current = onFilteredDataChange;
    // }, [onFilteredDataChange]);

    useEffect(() => {
        if (
            activeFilterKeysProp &&
            JSON.stringify(activeFilterKeys) !== JSON.stringify(activeFilterKeysProp)
        ) {
            setActiveFilterKeys(activeFilterKeysProp);
            setPendingSelection(null);
        }
    }, [activeFilterKeysProp]);

    useEffect(() => {
        if (!isConfiguringFilter) {
            setPendingSelection(null);
        }
    }, [isConfiguringFilter]);

    const handleCheckboxToggle = (colKey: string) => {
        if (pendingSelection && pendingSelection !== colKey) {
            return;
        }

        setActiveFilterKeys((prev) => {
            let updated: string[];
            let isAdded = false;

            if (prev.includes(colKey)) {
                updated = prev.filter((k) => k !== colKey);
                setPendingSelection(null);
            } else {
                updated = [...prev, colKey];
                isAdded = true;
                setPendingSelection(colKey);
            }

            setTimeout(() => {
                onActiveColumnsChange?.(updated, colKey, isAdded);
            });
            return updated;
        });
    };

    function getNestedValue(obj: any, path: string): any {
        return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
    }

    const filteredData = useMemo(() => {
        return data.filter((item) =>
            filters.every((f) => {
                if (!f.value || (Array.isArray(f.value) && f.value.length === 0)) return true;

                const fieldVal = getNestedValue(item, f.key);
                const mappedVal = valueMapper?.[f.key]?.(item);
                const colConfig = filterData?.find(c => c.value === f.key);
                const colType = colConfig?.fieldType ?? "string";

                if (typeof f.value === "object" && "start" in f.value && "end" in f.value) {
                    const itemDate = new Date(String(fieldVal));
                    const startDate = new Date(f.value.start);
                    const endDate = new Date(f.value.end);
                    return itemDate >= startDate && itemDate <= endDate;
                }

                if (Array.isArray(f.value)) {
                    if (Array.isArray(fieldVal)) {
                        return f.value.some(filterVal =>
                            fieldVal.some(v => String((v as any).id || (v as any).value || v).trim() === String(filterVal).trim())
                        );
                    } else {
                        return f.value.some(filterVal => String(fieldVal).trim() === String(filterVal).trim());
                    }
                }

                if (colType === "select") {
                    return String(fieldVal).trim() === String(f.value).trim();
                }


                const valForCompare = mappedVal ?? fieldVal;

                return String(valForCompare ?? "")
                    .trim()
                    .toLowerCase()
                    .includes(String(f.value).trim().toLowerCase());
            })

            // return String(fieldVal).trim().toLowerCase().includes(String(f.value).trim().toLowerCase());

        );
    }, [data, filters, filterData, valueMapper]);

    // useEffect(() => {
    //     onFilteredDataChange?.(filteredData);
    // }, [filteredData, onFilteredDataChange]);

    return (
        <div className="btn-group">
            <button
                className="btn btn-primary dropdown-toggle"
                type="button"
                id="dropdownMenuButton"
                data-bs-toggle="dropdown"
                aria-expanded="false"
            >
                Filtrer
            </button>
            <ul className="dropdown-menu" aria-labelledby="dropdownMenuButton">
                {columns.map((col) => {
                    const isChecked = activeFilterKeys.includes(String(col));
                    const isDisabled = pendingSelection !== null && pendingSelection !== String(col);
                    return (
                        <li key={String(col)}>
                            <div className="dropdown-item">
                                <div className="form-check">
                                    <input
                                        className="form-check-input"
                                        type="checkbox"
                                        id={String(col)}
                                        checked={isChecked}
                                        onChange={() => handleCheckboxToggle(String(col))}
                                        disabled={isDisabled}
                                    />
                                    <label
                                        className={`form-check-label ${isChecked ? 'fw-bold text-primary' : ''} ${isDisabled ? 'text-muted' : ''}`}
                                        htmlFor={String(col)}
                                    >
                                        {columnDescription![String(col)]}
                                    </label>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
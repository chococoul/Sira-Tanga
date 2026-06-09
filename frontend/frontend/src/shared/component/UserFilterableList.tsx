import { useState, useMemo } from "react";

type Primitive = string | number | boolean | null | undefined;

function extractValues(value: any): Primitive[] {
    if (Array.isArray(value)) {
        return value.flatMap(v => extractValues(v));
    } else if (typeof value === "object" && value !== null) {
        return Object.values(value).flatMap(v => extractValues(v));
    } else {
        return [value];
    }
}
function getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
}

export function useFilterableList<T>(
    data: T[],
    searchableFields: string[] = [],
    options?: { valueMapper?: Record<string, (row: T) => string> }
) {
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [filteredData, setFilteredData] = useState<T[]>(data);
    const { valueMapper } = options || {};

    // Add a state to track if filteredData has been explicitly set
    const [hasExplicitFilter, setHasExplicitFilter] = useState<boolean>(false);

    const activeData = useMemo(() => {
        // Always start with the original data when there's no explicit filter
        let tempData = data;

        // Only use filteredData if it has been explicitly set
        if (hasExplicitFilter) {
            tempData = filteredData;
        }

        if (searchTerm.trim() !== "" && searchableFields.length > 0) {
            const term = searchTerm.toLowerCase();

            // tempData = tempData.filter(item =>
            //     searchableFields.some(field => {
            //         const value = valueMapper?.[field]?.(item) ?? getNestedValue(item, field);
            //         const valuesToCheck = extractValues(value);

            //         return valuesToCheck.some(
            //             v =>
            //                 v !== null &&
            //                 v !== undefined &&
            //                 v.toString().toLowerCase().includes(term)
            //         );
            //     })
            // );
            tempData = tempData.filter(item =>
                searchableFields.some(field => {
                    const value = valueMapper?.[field]?.(item) ?? getNestedValue(item, field);
                    const valuesToCheck = extractValues(value);

                    return valuesToCheck.some(v => {
                        if (v === null || v === undefined) return false;

                        // If the field is "paiement" or any select, use exact match
                        if (field === "paymentsLabel") { // or any other select field
                            return String(v).trim().toLowerCase() === searchTerm.trim().toLowerCase()

                        }

                        // Otherwise fallback to partial match
                        return v.toString().toLowerCase().includes(searchTerm.toLowerCase());
                    });
                })
            );

        }

        return tempData;
    }, [data, filteredData, hasExplicitFilter, searchTerm, searchableFields, valueMapper]);

    const handleSearch = (term: string) => setSearchTerm(term);

    const handleFilterChange = (filtered: T[]) => {
        setFilteredData(filtered);
        // Set flag to indicate filteredData has been explicitly set
        setHasExplicitFilter(true);
    };

    return {
        filteredList: activeData,
        searchTerm,
        setSearchTerm: handleSearch,
        setFilteredData: handleFilterChange
    };
}
// import { useState } from "react";
// import { utils, write, writeFile } from "xlsx";
// import { saveAs } from "file-saver";


// interface GenericExportProps<T> {
//     data: T[];
//     columns: string[];
//     columnLabels?: Record<string, string>;
//     fileName?: string;
//     format?: "csv" | "xlsx" | "json";
//     filteredData?: T[];
//     derivedFields?: Record<string, (row: T) => any>;
// }

// const getNestedValue = (obj: any, path: string): any =>
//     path.split(".").reduce((acc, key) => (acc != null ? acc[key] : undefined), obj);

// const normalizeValue = (value: any): any => {
//     if (value === null || value === undefined) return "";

//     if (value instanceof Date) {
//         const day = String(value.getDate()).padStart(2, '0');
//         const month = String(value.getMonth() + 1).padStart(2, '0');
//         const year = value.getFullYear();
//         return `${day}/${month}/${year}`;
//     }

//     if (typeof value === "string" && value.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)) {
//         try {
//             const dateObj = new Date(value);
//             if (!isNaN(dateObj.getTime())) {
//                 const day = String(dateObj.getDate()).padStart(2, '0');
//                 const month = String(dateObj.getMonth() + 1).padStart(2, '0');
//                 const year = dateObj.getFullYear();
//                 return `${day}/${month}/${year}`;
//             }
//         } catch (e) {
//         }
//     }

//     if (Array.isArray(value)) {
//         if (value.length === 0) return "";
//         if (typeof value[0] === "object") {
//             return value
//                 .map(v =>
//                     v.name ??
//                     v.label ??
//                     v.title ??
//                     v.fullname ??
//                     v.id ??
//                     JSON.stringify(v)
//                 )
//                 .join(", ");
//         }

//         return value.join(", ");
//     }

//     if (typeof value === "object") {
//         return value.name ?? value.label ?? JSON.stringify(value);
//     }

//     return String(value);
// };

// const GenericExportComponent = <T extends object>({
//     data,
//     columns,
//     columnLabels,
//     fileName = "export",
//     format = "xlsx",
//     filteredData,
//     derivedFields
// }: GenericExportProps<T>) => {
//     const [loading, setLoading] = useState(false);

//     const exportData = () => {
//         setLoading(true);
//         const start = Date.now();

//         const exportList = filteredData ?? data;

//         const mappedData = exportList.map(row =>
//             columns.reduce((acc, col) => {
//                 const label = columnLabels?.[col] ?? col;

//                 let rawValue;
//                 if (derivedFields?.[col]) {
//                     rawValue = derivedFields[col](row);
//                 } else {
//                     rawValue = getNestedValue(row, col);
//                 }

//                 acc[label] = normalizeValue(rawValue);
//                 return acc;
//             }, {} as Record<string, any>)
//         );

//         if (format === "json") {
//             saveAs(
//                 new Blob([JSON.stringify(mappedData, null, 2)], {
//                     type: "application/json;charset=utf-8"
//                 }),
//                 `${fileName}.json`
//             );
//         }

//         if (format === "csv") {
//             const headers = Object.keys(mappedData[0] ?? {}).join(",");
//             const rows = mappedData.map(row =>
//                 Object.values(row)
//                     .map(v => `"${String(v).replace(/"/g, '""')}"`)
//                     .join(",")
//             );
//             const csvContent = [headers, ...rows].join("\n");
//             if (window.location.protocol !== "https:") {
//                 alert("Export requires HTTPS");
//                 return;
//             }

//             saveAs(
//                 new Blob([csvContent], {
//                     type: "text/csv;charset=utf-8",
//                 }),
//                 `${fileName}.csv`
//             );

//         }

//         if (format === "xlsx") {
//             const ws = utils.json_to_sheet(mappedData);
//             const wb = utils.book_new();
//             utils.book_append_sheet(wb, ws, "Export");
//             if (mappedData.length > 0) {
//                 const headers = Object.keys(mappedData[0]);
//                 const columnWidths = headers.map(header => {
//                     let maxLength = header.length;
//                     const checkLimit = Math.min(mappedData.length, 100);
//                     for (let i = 0; i < checkLimit; i++) {
//                         const value = mappedData[i][header];
//                         if (value != null) {
//                             const strValue = String(value);
//                             maxLength = Math.max(maxLength, strValue.length);
//                         }
//                     }
//                     const calculatedWidth = Math.ceil(maxLength * 1.1);
//                     return { wch: Math.min(Math.max(calculatedWidth, 10), 100) };
//                 });

//                 ws['!cols'] = columnWidths;
//             }

//             const wbout = write(wb, { bookType: "xlsx", type: "array" });

//             const blob = new Blob([wbout], {
//                 type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
//             });

//             saveAs(blob, `${fileName}.xlsx`);

//         }

//         const elapsed = Date.now() - start;
//         const delay = Math.max(300 - elapsed, 0);
//         setTimeout(() => setLoading(false), delay);
//     };

//     return (
//         <div className="">
//             <button
//                 className="btn btn-primary d-flex align-items-center"
//                 onClick={exportData}
//                 disabled={loading}
//             >
//                 {loading && (
//                     <span className="spinner-border spinner-border-sm" />
//                 )}
//                 {loading ? "Export en cours..." : "Exporter"}
//             </button>
//         </div>

//     );
// };

// export default GenericExportComponent;
export { };
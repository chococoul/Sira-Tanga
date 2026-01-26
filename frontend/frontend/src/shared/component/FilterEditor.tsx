import React from "react";
import Select from "react-select";
import { DateRange } from "../../type";



interface ColumnConfig {
    value: string;
    label?: string;
    fieldType: "string" | "number" | "date" | "select";
    options?: { label: string; value?: string }[];
    isMulti?: boolean;
}

interface FilterEditorProps {
    selectedKey: string;
    value: string | DateRange;
    filterData: ColumnConfig[];
    onChange: (val: string | DateRange) => void;
    onApply: () => void;
}

export const FilterEditor: React.FC<FilterEditorProps> = ({
    selectedKey,
    value,
    filterData,
    onChange,
    onApply
}) => {
    const colConfig = filterData.find(c => c.value === selectedKey);
    if (!colConfig) return null;
    const placeholder =
        colConfig.fieldType === "select"
            ? `Sélectionnez ${colConfig.label || colConfig.value}`
            : `Entrez ${colConfig.label || colConfig.value}`;

    const renderField = () => {
        switch (colConfig.fieldType) {
            case "number":
                return (
                    <>
                        <input
                            type="number"
                            className="form-control"
                            placeholder={placeholder}
                            value={typeof value === "string" ? value : ""}
                            onChange={e => onChange(e.target.value)}
                        />
                    </>

                );

            case "date": {
                const dateVal =
                    typeof value === "object"
                        ? value
                        : { start: "", end: "" };

                return (
                    <>
                        <div className="d-flex gap-2">
                            <input
                                type="date"
                                placeholder={placeholder}
                                className="form-control"
                                value={dateVal.start}
                                onChange={e =>
                                    onChange({ ...dateVal, start: e.target.value })
                                }
                            />
                            <input
                                type="date"
                                placeholder={placeholder}
                                className="form-control"
                                value={dateVal.end}
                                onChange={e =>
                                    onChange({ ...dateVal, end: e.target.value })
                                }
                            />
                        </div>
                    </>
                );
            }

            case "select":
                return (
                    <div className="col-md-8">
                        <Select
                            options={colConfig.options}
                            isMulti={colConfig.isMulti}
                            value={
                                colConfig.isMulti
                                    ? colConfig.options?.filter(o =>
                                        Array.isArray(value) ? value.includes(o.value) : false
                                    )
                                    : colConfig.options?.find(o => o.value === value)
                            }
                            onChange={(opt: any) => {
                                if (colConfig.isMulti) {
                                    onChange(opt ? opt.map((o: any) => o.value) : []);
                                } else {
                                    onChange(opt?.value || "");
                                }
                            }}

                            placeholder={placeholder}
                        />
                    </div>
                );


            default:
                return (
                    <>
                        <input
                            type="text"
                            placeholder={placeholder}
                            className="form-control"
                            value={typeof value === "string" ? value : ""}
                            onChange={e => onChange(e.target.value)}
                        />
                    </>


                );
        }
    };

    return (
        <div className="d-flex  gap-2 p-2 align-items-end">
            {renderField()}

            <button
                className="btn btn-primary"
                onClick={onApply}
                onKeyDown={e => e.key === "Enter" && onApply()}

                disabled={
                    typeof value === "string" && !value.trim()
                }
            >
                Appliquer
            </button>
        </div>
    );
};

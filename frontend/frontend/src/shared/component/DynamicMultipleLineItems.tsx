// import React, { useEffect, useState } from 'react';
// import Select from 'react-select';
// import CreatableSelect from 'react-select/creatable';

// export type FieldType = 'input' | 'number' | 'select' | 'creatable-select' | 'textarea';;

// export interface FieldConfig<T> {
//     key: keyof T;
//     label: string;
//     type: FieldType;
//     width?: number;
//     row?: number;
//     min?: number;
//     hidden?: boolean;
//     disabled?: boolean;
//     required?: boolean;
//     isMulti?: boolean;
//     options?: any[] | ((item: T) => any[]);
//     onChange?: (id: any, value: any, item: T) => void;
//     onCreateOption?: (inputValue: string, item: T) => void;
// }

// interface DynamicMultipleLineItemsProps<T> {
//     lineItems: T[];
//     setLineItems: React.Dispatch<React.SetStateAction<T[]>>;
//     fields: FieldConfig<T>[] | ((item: T) => FieldConfig<T>[]);
//     canAdd?: boolean;
//     canRemove?: boolean;
//     createNewItem: () => T;
//     getItemId: (item: T) => string | number | undefined;
//     layout?: {
//         topLeftFields?: (item: T) => FieldConfig<T>[];
//         commentField?: FieldConfig<T>;
//         bottomFields?: (item: T) => FieldConfig<T>[];
//     };
// }

// export function DynamicMultipleLineItems<T>({
//     lineItems,
//     setLineItems,
//     fields,
//     canAdd = true,
//     canRemove = true,
//     createNewItem,
//     getItemId,
//     layout
// }: DynamicMultipleLineItemsProps<T>) {

//     const [localFields, setLocalFields] = useState<FieldConfig<T>[] | ((item: T) => FieldConfig<T>[])>([]);

//     useEffect(() => {
//         setLocalFields(fields);
//     }, [fields]);

//     const handleFieldChange = (id: string | number | undefined, key: keyof T, value: any) => {
//         setLineItems(prev =>
//             prev.map(item =>
//                 getItemId(item) === id ? { ...item, [key]: value } : item
//             )
//         );
//     };
//     const isItemValid = (item: T, fields: FieldConfig<T>[]) => {
//         return fields
//             .filter(field => field.required)
//             .every(field => {
//                 const value = item[field.key];
//                 return value !== undefined && value !== null && value !== '';
//             });
//     };

//     const isLastItemValid = () => {
//         if (lineItems.length === 0) return false;
//         const lastItem = lineItems[lineItems.length - 1];
//         const currentFields = typeof localFields === 'function' ? localFields(lastItem) : localFields;
//         return isItemValid(lastItem, currentFields);
//     };

//     const addLineItem = () => {
//         setLineItems(prev => [...prev, createNewItem()]);
//     };

//     const removeLineItem = (id: string | number | undefined) => {
//         setLineItems(prev => prev.filter(item => getItemId(item) !== id));
//     };

//     const renderField = (field: FieldConfig<T>, item: T) => {
//         const value = item[field.key];
//         let rawOptions = typeof field.options === 'function' ? field.options(item) : field.options || []; if (field.type === 'select' && field.key === 'stockId') {
//             // Exclude products already selected in other lines
//             const selectedValues = lineItems
//                 .filter(i => getItemId(i) !== getItemId(item))
//                 .map(i => i[field.key])
//                 .filter(Boolean);
//             rawOptions = rawOptions.filter(opt => !selectedValues.includes(opt.value));
//         }

//         const SelectComponent = field.type === 'creatable-select' ? CreatableSelect : Select;


//         switch (field.type) {
//             case 'input':
//                 return (
//                     <input
//                         type="text"
//                         className="form-control"
//                         hidden={field.hidden}
//                         value={(value as string) || ''}
//                         onChange={e => handleFieldChange(getItemId(item), field.key, e.target.value)}
//                         disabled={field.disabled}
//                     />
//                 );
//             case 'number':
//                 return (
//                     <input
//                         type="number"
//                         className="form-control"
//                         hidden={field.hidden}
//                         value={typeof value === 'number' ? value : 0}
//                         min={field.min}
//                         onChange={e => {
//                             handleFieldChange(getItemId(item), field.key, Number(e.target.value))
//                             if (field.onChange) {
//                                 field.onChange?.(field.key, Number(e.target.value), item);
//                             }
//                         }}
//                         disabled={field.disabled}
//                     />

//                 );
//             case 'textarea':
//                 return (
//                     <textarea
//                         className="form-control"
//                         rows={field.row}
//                         value={(value as string) || ''}
//                         hidden={field.hidden}
//                         onChange={e =>
//                             handleFieldChange(getItemId(item), field.key, e.target.value)
//                         }
//                         disabled={field.disabled}
//                     />
//                 );
//             case 'select':
//             case 'creatable-select':
//                 if (field.hidden) return null;

//                 return (
//                     <SelectComponent
//                         isClearable
//                         isMulti={field.isMulti}
//                         isDisabled={field.disabled}
//                         options={rawOptions}
//                         value={
//                             field.isMulti
//                                 ? rawOptions.filter(opt => (value as any[])?.includes(opt.value))
//                                 : rawOptions.find(opt => opt.value === value)
//                         }
//                         onCreateOption={inputValue => field.onCreateOption?.(inputValue, item)}
//                         onChange={selectedOption => {
//                             if (field.isMulti) {
//                                 handleFieldChange(getItemId(item), field.key, selectedOption?.map((o: any) => o.value) || []);
//                             } else {
//                                 handleFieldChange(getItemId(item), field.key, selectedOption?.id || '');
//                                 if (field.onChange)
//                                     field.onChange?.(selectedOption?.id, selectedOption?.value, item);
//                             }
//                         }}
//                         menuPortalTarget={document.body}
//                     />
//                 );

//             default:
//                 return null;
//         }
//     };

//     return (
//         <div>
//             {lineItems?.map((item, index) => (
//                 <>
//                     <div key={String(getItemId(item))} className="row p-3">
//                         {/* ROW 2 — INPUTS */}
//                         <div className="col-sm-9 ">
//                             <div className="row">
//                                 {(layout?.topLeftFields?.(item) || [])
//                                     .filter(field => !field.hidden) // skip hidden fields
//                                     .map(field => (
//                                         <div key={String(field.key)} className={`col-sm-${field.width || 3} mb-3`}>
//                                             <label className="form-label">
//                                                 {field.label}
//                                                 {field.required && <span className="text-danger">*</span>}
//                                             </label>
//                                             {renderField(field, item)}
//                                         </div>
//                                     ))
//                                 }
//                             </div>
//                         </div>

//                         {/* ROW 4 — INPUTS */}
//                         <div className="col-sm-3">
//                             {/* <div className="row"> */}
//                             {(layout?.bottomFields?.(item) || [])
//                                 .filter(field => !field.hidden) // skip hidden fields
//                                 .map(field => (
//                                     <div key={String(field.key)} className={`col-sm-${field.width || 4} mb-3`}>
//                                         <label className="form-label">
//                                             {field.label}
//                                             {field.required && <span className="text-danger">*</span>}
//                                         </label>
//                                         {renderField(field, item)}
//                                     </div>
//                                 ))}
//                         </div>
//                     </div>
//                     <div className="row justify-content-end">
//                         <div className="col-sm-1 d-flex align-items-end mb-3">
//                             {canAdd && index === lineItems.length - 1 && (
//                                 <button
//                                     className="btn btn-primary"
//                                     onClick={addLineItem}
//                                     disabled={!isLastItemValid()}
//                                 >
//                                     <i className="ti ti-circle-plus fs-5"></i>
//                                 </button>
//                             )}
//                             {canRemove && index !== lineItems.length - 1 && (
//                                 <button className="btn btn-danger" onClick={() => removeLineItem(getItemId(item))}>
//                                     <i className="ti ti-circle-x fs-5"></i>
//                                 </button>
//                             )}
//                         </div>
//                     </div>
//                 </>
//             ))}
//         </div>
//     );
// }
export { }
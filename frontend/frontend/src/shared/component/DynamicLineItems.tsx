// import React, { useEffect, useState } from 'react';
// import CreatableSelect from 'react-select/creatable';
// import Select, { components } from 'react-select';
// import { useAppDispatch, useAppSelector } from '../../app/hooks';
// // import { getPriceListsAsync, selectPriceLists } from '../../features/priceList/priceListSlice';
// import { FieldConfig } from './DynamicMultipleLineItems';

// type FieldType = 'input' | 'number' | 'select' | 'creatable-select';



// interface DynamicLineItemsProps<T> {
//     lineItems: T[];
//     setLineItems: React.Dispatch<React.SetStateAction<T[]>>;
//     // fields: FieldConfig<T>[];
//     fields: FieldConfig<T>[] | ((item: T) => FieldConfig<T>[]);
//     canAdd?: boolean;
//     canRemove?: boolean;
//     createNewItem: () => T; // Important : comment créer un nouvel objet vide
//     getItemId: (item: T) => string | number | undefined; // Important : comment retrouver l'ID unique
// }

// export function DynamicLineItems<T>({
//     lineItems,
//     setLineItems,
//     fields,
//     canAdd,
//     canRemove,
//     createNewItem,
//     getItemId,
// }: DynamicLineItemsProps<T>) {

//     const dispatch = useAppDispatch();
//     const priceLists = useAppSelector(selectPriceLists);

//     const [localFields, setLocalFields] = useState<FieldConfig<T>[] | ((item: T) => FieldConfig<T>[])>([]);
//     const [selectedPriceList, setSelectedPriceList] = useState<IPriceList>();

//     useEffect(() => {
//         if (priceLists && priceLists.length === 0) {
//             dispatch(getPriceListsAsync()).then(resp => {
//                 if (resp.meta.requestStatus === 'fulfilled') {
//                     let results = resp.payload as IPriceList[];
//                     let currentPriceList = results.find(p => p.isCurrent === true)
//                     console.log('currentPriceList', currentPriceList)
//                     setSelectedPriceList(currentPriceList);
//                 }
//             })
//         }
//     }, [])

//     useEffect(() => {
//         setLocalFields(fields);
//     }, [fields])

//     useEffect(() => {
//         // console.log("lineItems", lineItems);

//     }, [lineItems])

//     const handleFieldChange = (id: string | number | undefined, key: keyof T, value: any) => {
//         setLineItems(prev =>
//             prev.map(item =>
//                 getItemId(item) === id ? { ...item, [key]: value } : item
//             )
//         );
//     };

//     const addLineItem = () => {
//         setLineItems(prev => [...prev, createNewItem()]);
//     };

//     const removeLineItem = (id: string | number | undefined) => {
//         setLineItems(prev => prev.filter(item => getItemId(item) !== id));
//     };

//     const renderField = (field: FieldConfig<T>, item: T) => {

//         const value = item[field.key];

//         const rawOptions = field.key === 'packagingId'
//             ? (item as any).availablePackagingOptions || []
//             : typeof field.options === 'function'
//                 ? field.options(item)
//                 : field.options || [];

//         const usedValues = lineItems
//             .filter(li => getItemId(li) !== getItemId(item))
//             .map(li => li[field.key])
//             .flat();

//         // console.log('rawOptions', rawOptions)

//         const filteredOptions = rawOptions.filter((opt: { label: string; value: any, id: any }) => {
//             if (field.key === 'productId') {
//                 return !lineItems.some(li =>
//                     getItemId(li) !== getItemId(item) &&
//                     (li as any).productId === opt.id &&
//                     (li as any).stockId === opt.value
//                 );
//             }

//             if (field.key === 'packagingId') {
//                 return !lineItems.some(li =>
//                     getItemId(li) !== getItemId(item) &&
//                     (li as any).packagingId === opt.value
//                 );
//             }

//             if (field.isMulti) {
//                 return !(usedValues as any[]).includes(opt.value);
//             } else {
//                 return !usedValues.includes(opt.value);
//             }
//         });

//         // console.log('filteredOptions', filteredOptions)

//         const SelectComponent = field.type === 'creatable-select' ? CreatableSelect : Select;

//         switch (field.type) {
//             case 'input':
//                 return (
//                     <input
//                         type="text"
//                         className="form-control"
//                         value={(value as string) || ''}
//                         onChange={(e) => handleFieldChange(getItemId(item), field.key, e.target.value)}
//                         disabled={field.disabled}
//                     />
//                 );
//             case 'number':
//                 return (
//                     <input
//                         type="number"
//                         className="form-control"
//                         value={value !== undefined ? Number(value) : 0}
//                         onChange={(e) => {
//                             const newValue = Number(e.target.value);
//                             if ((item as any).max) {
//                                 if (newValue <= (item as any).max) {
//                                     handleFieldChange(getItemId(item), field.key, newValue);
//                                 }
//                                 else {
//                                     handleFieldChange(getItemId(item), field.key, (item as any).max);
//                                 }
//                             }
//                             else {
//                                 handleFieldChange(getItemId(item), field.key, newValue);
//                             }
//                         }}
//                         disabled={field.disabled || (field.key === "returnedPackagingQuantity" && !(item as any).packagingId) || (field.key === "returnedQuantity" && (item as any).packagingId)}
//                         max={(item as any).max}
//                     />
//                 );
//             case 'select':
//             case 'creatable-select':
//                 return (
//                     <SelectComponent
//                         key={getItemId(item)}
//                         isClearable
//                         isMulti={field.isMulti}
//                         isDisabled={field.disabled}
//                         options={filteredOptions}
//                         value={
//                             field.isMulti
//                                 ? rawOptions.filter((opt: { label: string; value: any }) => (value as any[])?.includes(opt.value))
//                                 : rawOptions.find((opt: { label: string; value: any }) => opt.value === value)
//                         }
//                         menuPortalTarget={document.body}
//                         onCreateOption={(inputValue) => field.onCreateOption && field.onCreateOption(inputValue, item)}
//                         onChange={(selectedOption: any) => {
//                             if (field.isMulti) {
//                                 const selectedValues = selectedOption?.map((opt: any) => opt.value) || [];
//                                 handleFieldChange(getItemId(item), field.key, selectedValues);
//                             } else {
//                                 if (field.key === "stockId") {
//                                     let unitPrice = getDefaultUnitPrice(selectedOption?.id)
//                                     handleFieldChange(getItemId(item), field.key, selectedOption?.value || '');
//                                     handleFieldChange(getItemId(item), "productId" as keyof T, selectedOption?.id || '');
//                                     handleFieldChange(getItemId(item), "unitPrice" as keyof T, unitPrice > 0 ? unitPrice : (selectedOption?.price || ''));
//                                 }
//                                 else if (field.key === "packagingId") {
//                                     // Trouver un moyen pour avoir productId
//                                     console.log('selectedOption', selectedOption);
//                                     let unitPrice = getDefaultUnitPrice(selectedOption?.id, selectedOption?.value)
//                                     handleFieldChange(getItemId(item), "unitPrice" as keyof T, unitPrice > 0 ? unitPrice : (selectedOption?.price || ''));
//                                     handleFieldChange(getItemId(item), "packagingId" as keyof T, selectedOption?.value || '');
//                                 }
//                                 else {
//                                     handleFieldChange(getItemId(item), field.key, selectedOption?.value || '');
//                                 }
//                                 if (field.onChange) {
//                                     field.onChange(selectedOption?.id, selectedOption?.value, item);
//                                 }
//                             }
//                         }}
//                     />
//                 );
//             default:
//                 return null;
//         }
//     };

//     const isItemValid = (item: T, fields: FieldConfig<T>[]) => {
//         return fields
//             .filter(field => field.required)
//             .every(field => {
//                 const value = item[field.key];
//                 return value !== undefined && value !== null && value !== '' && value !== 0;
//             });
//     };

//     const isLastItemValid = () => {
//         if (lineItems.length === 0) return false;
//         const lastItem = lineItems[lineItems.length - 1];
//         const currentFields = typeof localFields === 'function' ? localFields(lastItem) : localFields;
//         return isItemValid(lastItem, currentFields);
//     };

//     const getDefaultUnitPrice = (productId: string, packagingId?: string): number => {
//         console.log('productId', productId);
//         console.log('packagingId', packagingId);
//         if (packagingId) {
//             return selectedPriceList?.priceListItems?.find(p => p.packagingId === packagingId)?.unitPrice!;
//         } else if (productId) {
//             return selectedPriceList?.priceListItems?.find(p => p.productId === productId && p.packagingId === null)?.unitPrice!;
//         }

//         return 0;
//     }

//     return (
//         <div>
//             {lineItems?.map((item, index) => {
//                 const actualFields = typeof localFields === 'function' ? localFields(item) : localFields;
//                 return (
//                     <div className="row" key={String(getItemId(item)) || index}>
//                         {actualFields.map((field, fieldIndex) => (
//                             <div className={`col-md-${field.width} mb-3`} key={fieldIndex}>
//                                 {/* <label className="form-label">{field.label}</label> */}
//                                 {renderField(field, item)}
//                             </div>
//                         ))}
//                         <div className="col-md-1 d-flex align-items-end mb-3">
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
//                 )
//             })}
//         </div>
//     );
// }
export { }
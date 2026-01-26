import { useEffect, useState } from "react";
function getStringArrayFromObjectArray(data: any[]): any[] {
  const unique: any[] = data.map((item: any) => item.value);
  return unique;
}

export function getObjectArrayFromIdStringArray(
  data: any[],
  ids: any[]
): any[] {
  let result: any[] = [];
  ids.forEach((id) => {
    result.push(
      data.filter((obj) => {
        return obj.id == id;
      })
    );
  });
  return result;
}

export function search(list: any[], searchTerme: string): any[] {
  let result: any[] = [];
  list.filter(o => {
    return Object.entries(o).forEach(([key, value]) => {
      var valueToCheck = value;

      if ((typeof value) === "object") {
        //FIXME: Trouver une autre facon de parser les objects complexes
        valueToCheck = JSON.stringify(value);
      }

      if (valueToCheck !== null && valueToCheck !== undefined) {
        if (String(valueToCheck).toLocaleLowerCase().includes(searchTerme)) {
          result.push(o);
        }
      }
    });
  });
  result = Object.values(result.reduce((acc, cur) => Object.assign(acc, { [cur.id]: cur }), {}))
  return result
}

export function mapObjectToFormData(object: any): FormData {
  let formData = new FormData();
  Object.entries(object!).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      if (key !== "idBackFile" && key !== "idFrontFile") {
        formData.append(`${key}`, `${value}`);
      }
    }
  });
  return formData;
}

export function mapFormDataToObject(data: FormData): FormData {
  let value: any = {};
  const pairs = Array.from(data.entries());
  for (let pair of pairs) {
    value = { ...value, [pair[0]]: pair[1] };
  }
  return value;
}

export function sortedArray(array: any[]): any[] {
  array.sort(
    (a: any, b: any) =>
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
  );
  return array;
}

export function updateArrayByItemId(array: any[], item: any): any[] {
  let indexOf = array.findIndex((a) => a.id === item.id);
  array.splice(indexOf, 1);
  array.push(item);
  array.sort(
    (a: any, b: any) =>
      new Date(b.dateModified).getTime() - new Date(a.dateModified).getTime()
  );
  return array;
}

export function addNewItemToObjectArray(array: any[], item: any): any[] {
  array.push(item);
  array.sort(
    (a: any, b: any) =>
      new Date(b.dateModified).getTime() - new Date(a.dateModified).getTime()
  );
  return array;
}

export function removeItemFromObjectArray(array: any[], id: string): any[] {
  let indexOf = array.findIndex((a) => a.id === id);
  array.splice(indexOf, 1);
  array.sort(
    (a: any, b: any) =>
      new Date(b.dateModified).getTime() - new Date(a.dateModified).getTime()
  );
  return array;
}

const objectToFormData = (obj: Record<string, any>): FormData => {
  const formData = new FormData();

  Object.entries(obj).forEach(([key, value]) => {
    if (value instanceof File) {
      formData.append(key, value); // Pour les fichiers
    } else if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else if (typeof value === "object" && value !== null) {
      // Tu peux adapter selon si tu veux flatten ou JSON.stringify
      formData.append(key, JSON.stringify(value));
    } else if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  return formData;
};

export default objectToFormData;




export const toMoneyFormat = (value: number | string): string => {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "";

  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

export const getAccountTypeDescription = (value: number | string): string => {
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "";

  return num === 0 ? "Revenu" : num === 1 ? "Dépense" : 'Transfert';
};

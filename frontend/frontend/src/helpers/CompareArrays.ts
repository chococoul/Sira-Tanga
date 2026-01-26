export function compareArrays<T>(initial: T[], current: T[]): { added: T[]; removed: T[] } {
    const removed = initial.filter(item => !current.includes(item));
    const added = current.filter(item => !initial.includes(item));

    return { added, removed };
}

export function diffArray<T>(arr1: T[], arr2: T[]): T[] {
    return [
        ...arr1.filter((item) => !arr2.includes(item)),
        ...arr2.filter((item) => !arr1.includes(item)),
    ];
}

export function diffArrayByKey<T, K extends keyof T>(arr1: T[], arr2: T[], key: K): T[] {
    const values1 = new Set(arr1.map(item => item[key]));
    const values2 = new Set(arr2.map(item => item[key]));

    const onlyInArr1 = arr1.filter(item => !values2.has(item[key]));
    const onlyInArr2 = arr2.filter(item => !values1.has(item[key]));

    return [...onlyInArr1, ...onlyInArr2];
}

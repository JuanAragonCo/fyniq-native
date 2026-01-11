type IdObject = {id: string};
export type NoId<T> = T extends IdObject ? Omit<T, 'id'> : T;

type IdObject = {id: string};
export type NoId<T> = T extends IdObject ? Omit<T, 'id'> : T;

export type IconName<T> = T extends React.ComponentClass<infer P> ? P extends {name: infer Name} ? Name : never : never;

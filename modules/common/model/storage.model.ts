export interface IStorage {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, newItem: string) => Promise<void>;
}

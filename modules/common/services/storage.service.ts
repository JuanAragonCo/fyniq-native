import { IStorage } from "../model";
import AsyncStorage from '@react-native-async-storage/async-storage';

class LStorage implements IStorage {
  getItem: (key: string) => Promise<string | null> = async (key) => {
    return await AsyncStorage.getItem(key);
  }

  setItem: (key: string, newItem: string) => Promise<void> = async (key, item) => {
    await AsyncStorage.setItem(key, item);
  }
}

export const lStorage = new LStorage();

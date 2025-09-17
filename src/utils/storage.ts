import {MMKV} from 'react-native-mmkv';

export const persistentStorage = new MMKV({id: 'commute-timely-store'});

export const mmkvJSONStorage = {
  getItem: (key: string): string | null => {
    const value = persistentStorage.getString(key);
    return value ?? null;
  },
  setItem: (key: string, value: string): void => {
    persistentStorage.set(key, value);
  },
  removeItem: (key: string): void => {
    persistentStorage.delete(key);
  },
};

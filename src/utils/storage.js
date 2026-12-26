import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Storage keys used across the local prototype.
 * All data stays strictly on-device in AsyncStorage.
 */
export const STORAGE_KEYS = {
  USERS: '@handwriting_hero/users_v1',
  SESSION: '@handwriting_hero/session_v1',
  ATTEMPTS_PREFIX: '@handwriting_hero/attempts_v1_',
};

export async function readJSON(key, fallback = null) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null || raw === undefined) {
      return fallback;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`[storage] Failed to read key "${key}":`, error);
    return fallback;
  }
}

export async function writeJSON(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`[storage] Failed to write key "${key}":`, error);
    return false;
  }
}

export async function removeKey(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`[storage] Failed to remove key "${key}":`, error);
    return false;
  }
}

// The browser features behind data.gleam.

import { Result$Ok, Result$Error } from "./gleam.mjs";

// Node exposes a localStorage that warns and then throws unless a storage file
// is configured. Tests run there. The library only needs storage in a browser,
// so skip it anywhere else. In a browser it can still throw: the site can block
// it, or a write can run out of space.
function browserStorage() {
  if (typeof window === "undefined") return undefined;
  try {
    const storage = window.localStorage;
    if (
      !storage ||
      typeof storage.getItem !== "function" ||
      typeof storage.setItem !== "function"
    ) {
      return undefined;
    }
    return storage;
  } catch {
    return undefined;
  }
}

export function storageGet(key) {
  try {
    const storage = browserStorage();
    if (!storage) return Result$Error(undefined);
    const value = storage.getItem(key);
    return value === null ? Result$Error(undefined) : Result$Ok(value);
  } catch {
    return Result$Error(undefined);
  }
}

export function storageSet(key, value) {
  try {
    const storage = browserStorage();
    if (!storage) return;
    storage.setItem(key, value);
  } catch (error) {
    console.error(`Couldn't save: ${error.message}`);
  }
}

// Ask the user to name a new drawing; "" (empty string) means they cancelled.
export function promptDrawingName() {
  const name = window.prompt("Name for the new drawing:");
  return name === null ? "" : name;
}

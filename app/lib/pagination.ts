/**
 * Utility functions for handling pagination with cursors
 */

/**
 * Stores a cursor for a specific page in local storage
 * 
 * @param collectionHandle - The handle of the collection
 * @param page - The page number
 * @param cursor - The cursor to store
 * @param filterParams - Optional filter parameters that define the current view
 */
export function storeCursorForPage(
  collectionHandle: string,
  page: number,
  cursor: string,
  filterParams?: string
): void {
  try {
    const storageKey = getStorageKey(collectionHandle, filterParams);
    const storedCursors = getCursorStorage(storageKey);
    
    // Update the cursor for the current page
    storedCursors[page.toString()] = cursor;
    
    // Save back to localStorage
    localStorage.setItem(storageKey, JSON.stringify(storedCursors));
  } catch (error) {
    console.error("Error storing pagination cursor:", error);
  }
}

/**
 * Gets the cursor for a specific page from local storage
 * 
 * @param collectionHandle - The handle of the collection
 * @param page - The page number to get the cursor for
 * @param filterParams - Optional filter parameters that define the current view
 * @returns The cursor for the specified page, or undefined if not found
 */
export function getCursorForPage(
  collectionHandle: string,
  page: number,
  filterParams?: string
): string | undefined {
  try {
    const storageKey = getStorageKey(collectionHandle, filterParams);
    const storedCursors = getCursorStorage(storageKey);
    
    return storedCursors[page.toString()];
  } catch (error) {
    console.error("Error retrieving pagination cursor:", error);
    return undefined;
  }
}

/**
 * Clears all stored cursors for a collection when filters change
 * 
 * @param collectionHandle - The handle of the collection
 */
export function clearCursorsForCollection(collectionHandle: string): void {
  try {
    // Get all keys from localStorage
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(`collection_${collectionHandle}_cursors`)) {
        keys.push(key);
      }
    }
    
    // Remove all matching keys
    keys.forEach(key => localStorage.removeItem(key));
  } catch (error) {
    console.error("Error clearing pagination cursors:", error);
  }
}

/**
 * Helper function to get the storage key for cursors
 */
function getStorageKey(collectionHandle: string, filterParams?: string): string {
  // If we have filter parameters, include them in the storage key to separate 
  // cursors for different filter combinations
  if (filterParams) {
    // Create a hash of the filter params to avoid extremely long keys
    const filterHash = hashString(filterParams);
    return `collection_${collectionHandle}_cursors_${filterHash}`;
  }
  
  return `collection_${collectionHandle}_cursors`;
}

/**
 * Helper function to get cursor storage object from localStorage
 */
function getCursorStorage(storageKey: string): Record<string, string> {
  try {
    const storedData = localStorage.getItem(storageKey);
    return storedData ? (JSON.parse(storedData) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

/**
 * Simple string hashing function to create shorter keys for localStorage
 */
function hashString(str: string): string {
  let hash = 0;
  if (str.length === 0) return hash.toString();
  
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  return Math.abs(hash).toString(36);
}
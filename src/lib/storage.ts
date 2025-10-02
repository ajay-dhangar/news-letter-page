// Local Storage utilities for newsletter data management

export interface StoredSubscription {
  id: string;
  name: string;
  email: string;
  interests: string[];
  frequency: 'weekly' | 'biweekly' | 'monthly';
  doubleOptIn: boolean;
  subscribedAt: string;
  status: 'active' | 'pending' | 'unsubscribed';
}

export interface ReadingHistory {
  issueId: string;
  readAt: string;
  readTime: number; // in seconds
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  emailNotifications: boolean;
  browserNotifications: boolean;
  preferredReadingTime: 'morning' | 'afternoon' | 'evening';
}

const STORAGE_KEYS = {
  SUBSCRIPTION: 'codeharborhub_subscription',
  READING_HISTORY: 'codeharborhub_reading_history',
  PREFERENCES: 'codeharborhub_preferences',
  BOOKMARKS: 'codeharborhub_bookmarks',
  SEARCH_HISTORY: 'codeharborhub_search_history'
} as const;

// Subscription Management
export const saveSubscription = (subscription: Omit<StoredSubscription, 'id' | 'subscribedAt'>): StoredSubscription => {
  const newSubscription: StoredSubscription = {
    ...subscription,
    id: generateId(),
    subscribedAt: new Date().toISOString(),
    status: subscription.doubleOptIn ? 'pending' : 'active'
  };
  
  localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(newSubscription));
  return newSubscription;
};

export const getSubscription = (): StoredSubscription | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTION);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Error reading subscription from localStorage:', error);
    return null;
  }
};

export const updateSubscription = (updates: Partial<StoredSubscription>): StoredSubscription | null => {
  const current = getSubscription();
  if (!current) return null;
  
  const updated = { ...current, ...updates };
  localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(updated));
  return updated;
};

export const unsubscribe = (): boolean => {
  try {
    const subscription = getSubscription();
    if (subscription) {
      updateSubscription({ status: 'unsubscribed' });
    }
    return true;
  } catch (error) {
    console.error('Error unsubscribing:', error);
    return false;
  }
};

// Reading History Management
export const addToReadingHistory = (issueId: string, readTime: number = 0): void => {
  try {
    const history = getReadingHistory();
    const existingIndex = history.findIndex(item => item.issueId === issueId);
    
    const newEntry: ReadingHistory = {
      issueId,
      readAt: new Date().toISOString(),
      readTime
    };
    
    if (existingIndex >= 0) {
      history[existingIndex] = newEntry;
    } else {
      history.unshift(newEntry);
    }
    
    // Keep only last 100 entries
    const trimmedHistory = history.slice(0, 100);
    localStorage.setItem(STORAGE_KEYS.READING_HISTORY, JSON.stringify(trimmedHistory));
  } catch (error) {
    console.error('Error saving reading history:', error);
  }
};

export const getReadingHistory = (): ReadingHistory[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.READING_HISTORY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading history from localStorage:', error);
    return [];
  }
};

export const isIssueRead = (issueId: string): boolean => {
  const history = getReadingHistory();
  return history.some(item => item.issueId === issueId);
};

export const getReadingStats = () => {
  const history = getReadingHistory();
  const totalIssuesRead = history.length;
  const totalReadingTime = history.reduce((sum, item) => sum + item.readTime, 0);
  const averageReadingTime = totalIssuesRead > 0 ? totalReadingTime / totalIssuesRead : 0;
  
  return {
    totalIssuesRead,
    totalReadingTime,
    averageReadingTime,
    lastReadAt: history[0]?.readAt || null
  };
};

// Bookmarks Management
export const addBookmark = (issueId: string): void => {
  try {
    const bookmarks = getBookmarks();
    if (!bookmarks.includes(issueId)) {
      bookmarks.unshift(issueId);
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
    }
  } catch (error) {
    console.error('Error adding bookmark:', error);
  }
};

export const removeBookmark = (issueId: string): void => {
  try {
    const bookmarks = getBookmarks();
    const filtered = bookmarks.filter(id => id !== issueId);
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing bookmark:', error);
  }
};

export const getBookmarks = (): string[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading bookmarks from localStorage:', error);
    return [];
  }
};

export const isBookmarked = (issueId: string): boolean => {
  return getBookmarks().includes(issueId);
};

// User Preferences
export const savePreferences = (preferences: Partial<UserPreferences>): void => {
  try {
    const current = getPreferences();
    const updated = { ...current, ...preferences };
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving preferences:', error);
  }
};

export const getPreferences = (): UserPreferences => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    const defaults: UserPreferences = {
      theme: 'system',
      emailNotifications: true,
      browserNotifications: false,
      preferredReadingTime: 'morning'
    };
    return stored ? { ...defaults, ...JSON.parse(stored) } : defaults;
  } catch (error) {
    console.error('Error reading preferences from localStorage:', error);
    return {
      theme: 'system',
      emailNotifications: true,
      browserNotifications: false,
      preferredReadingTime: 'morning'
    };
  }
};

// Search History
export const addToSearchHistory = (query: string): void => {
  if (!query.trim()) return;
  
  try {
    const history = getSearchHistory();
    const filtered = history.filter(item => item !== query);
    filtered.unshift(query);
    
    // Keep only last 20 searches
    const trimmed = filtered.slice(0, 20);
    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(trimmed));
  } catch (error) {
    console.error('Error saving search history:', error);
  }
};

export const getSearchHistory = (): string[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error reading search history from localStorage:', error);
    return [];
  }
};

export const clearSearchHistory = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
  } catch (error) {
    console.error('Error clearing search history:', error);
  }
};

// Utility functions
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Data export/import for backup
export const exportUserData = () => {
  return {
    subscription: getSubscription(),
    readingHistory: getReadingHistory(),
    preferences: getPreferences(),
    bookmarks: getBookmarks(),
    searchHistory: getSearchHistory(),
    exportedAt: new Date().toISOString()
  };
};

export const importUserData = (data: any): boolean => {
  try {
    if (data.subscription) {
      localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(data.subscription));
    }
    if (data.readingHistory) {
      localStorage.setItem(STORAGE_KEYS.READING_HISTORY, JSON.stringify(data.readingHistory));
    }
    if (data.preferences) {
      localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(data.preferences));
    }
    if (data.bookmarks) {
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(data.bookmarks));
    }
    if (data.searchHistory) {
      localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(data.searchHistory));
    }
    return true;
  } catch (error) {
    console.error('Error importing user data:', error);
    return false;
  }
};

// Clear all data
export const clearAllData = (): void => {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
};
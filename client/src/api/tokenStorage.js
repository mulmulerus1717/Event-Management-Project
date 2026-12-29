// localStorage keeps the login after a refresh and shares it between tabs.
const KEY = 'event-portal-token';

export const tokenStorage = {
  get: () => localStorage.getItem(KEY),
  set: (token) => localStorage.setItem(KEY, token),
  clear: () => localStorage.removeItem(KEY),

  /** Calls back when another tab of this browser logs in or out. */
  onChangeInOtherTab(callback) {
    const listener = (event) => event.key === KEY && callback(event.newValue);
    window.addEventListener('storage', listener);
    return () => window.removeEventListener('storage', listener);
  },
};

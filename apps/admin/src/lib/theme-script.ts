export const THEME_KEY = 'ops-admin:theme';

/** Runs before the first paint, so light mode doesn't flash dark. */
export const themeScript = `try{if(localStorage.getItem('${THEME_KEY}')==='light')document.documentElement.dataset.theme='light'}catch{}`;

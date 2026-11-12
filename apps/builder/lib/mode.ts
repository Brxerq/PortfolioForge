/** Its own key: the preview shares this origin, and the site's visitor switch uses `pf-mode`. */
export const BUILDER_MODE_KEY = 'pf-builder-mode';
/** Runs before paint (shell layout), so a dark builder does not flash light. Fixed string, no user data. */
export const BUILDER_MODE_SCRIPT = `try{var m=localStorage.getItem('${BUILDER_MODE_KEY}');if(m==='light'||m==='dark')document.documentElement.setAttribute('data-mode',m)}catch(e){}`;

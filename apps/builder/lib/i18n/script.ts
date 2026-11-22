/** The builder's own language is kept in this browser only: not in the config, not in the settings file. */
export const BUILDER_LANG_KEY = 'pf-builder-lang';
/** The shipped ids and the right-to-left ones; `i18n.test.ts` checks them against `MESSAGES` and `dirFor`. */
export const SHIPPED_LANGS = ['en', 'ar', 'es', 'fr', 'de', 'pt', 'ru', 'ja', 'ko', 'zh-Hans', 'zh-Hant'];
export const RTL_LANGS = ['ar'];
/**
 * Runs before paint (shell layout), so an Arabic builder does not flash left to right.
 * Same pick as `pickLang`: the saved language if shipped, else the first browser language shipped, else English.
 * `k` is a copy of `langKey` from the engine (Chinese goes by script); `i18n.test.ts` checks they agree.
 * Fixed string, no user data. Kept apart from `index.ts`, which uses React hooks the server layout cannot import.
 */
export const BUILDER_LANG_SCRIPT = `try{var k=function(t){var p=String(t).toLowerCase().split('-'),r=p.slice(1);if(p[0]!=='zh')return p[0];if(r.indexOf('hant')>=0)return 'zh-Hant';if(r.indexOf('hans')>=0)return 'zh-Hans';return r.indexOf('tw')>=0||r.indexOf('hk')>=0||r.indexOf('mo')>=0?'zh-Hant':'zh-Hans'},s=${JSON.stringify(SHIPPED_LANGS)},r=${JSON.stringify(RTL_LANGS)},l=null;try{l=localStorage.getItem('${BUILDER_LANG_KEY}')}catch(e){}if(s.indexOf(l)<0){l='en';var b=navigator.languages||[navigator.language];for(var i=0;i<b.length;i++){var p=k(b[i]);if(s.indexOf(p)>=0){l=p;break}}}var d=document.documentElement;d.lang=l;d.dir=r.indexOf(l)>=0?'rtl':'ltr'}catch(e){}`;

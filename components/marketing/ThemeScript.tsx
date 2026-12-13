/**
 * Sets the colour theme on <html> before the page is painted, so there's no flash of the wrong one. A choice made with
 * the toggle is remembered; until then the visitor's system setting decides.
 */
export const THEME_KEY = "verbvo-theme";

const script = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})()`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

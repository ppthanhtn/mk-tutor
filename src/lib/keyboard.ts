// Tablets: when the on-screen keyboard opens, the visual viewport shrinks. We mark <html> with
// the "kb" class so the layout can shrink to fit above the keyboard (see styles.css).
export function watchKeyboard() {
  const vv = window.visualViewport;
  if (!vv) return;
  const update = () => {
    const open = vv.height < window.innerHeight * 0.8;
    const typing = document.activeElement?.tagName === "INPUT" && matchMedia("(pointer: coarse)").matches;
    document.documentElement.classList.toggle("kb", open && typing);
  };
  vv.addEventListener("resize", update);
  document.addEventListener("focusin", () => setTimeout(update, 350));
  document.addEventListener("focusout", () => setTimeout(update, 350));
}

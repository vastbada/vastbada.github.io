/* 그림 저장 막기와 개발자 도구 단축키 막기. 프롬프트 아카이브와 같은 방식. 프롬프트 글씨와 입력칸은 복사할 수 있게 둔다 */
{
const TEXT_OK = 'input, textarea, pre, [contenteditable]', el = e => e.target instanceof Element ? e.target : null;
document.addEventListener('contextmenu', e => { const t = el(e); if (t && t.closest(TEXT_OK) && !t.closest('img')) return; e.preventDefault(); }, true);
document.addEventListener('dragstart', e => { const t = el(e); if (t && t.closest('img, a, canvas')) e.preventDefault(); }, true);
/* F12, Ctrl+Shift+I/J/C, Ctrl+U(소스 보기), Ctrl+S(페이지 저장). 맥은 Cmd */
addEventListener('keydown', e => {
  if (e.isComposing) return; const k = String(e.key || '').toUpperCase(), c = String(e.code || '').replace(/^Key/, '').toUpperCase() || k, mod = e.ctrlKey || e.metaKey;
  if (k === 'F12' || c === 'F12' || (mod && e.shiftKey && 'IJC'.includes(c)) || (e.metaKey && e.altKey && 'IJCU'.includes(c)) || (mod && !e.shiftKey && !e.altKey && (c === 'U' || c === 'S'))) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
}

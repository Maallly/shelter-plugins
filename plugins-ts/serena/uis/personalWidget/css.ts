export const css = `
.pw-card { display: flex; flex-direction: column; gap: 12px; padding: 16px; border-radius: 16px;
  background: var(--background-mod-subtle, rgba(255,255,255,.04)); color: var(--text-default); }
.pw-header { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 500; }
.pw-header-icon { display: inline-flex; flex: none; opacity: .7; }
.pw-header-icon svg { width: 14px; height: 14px; }
.pw-report { all: unset; margin-left: auto; display: inline-flex; padding: 4px; border-radius: 6px; cursor: pointer;
  color: var(--text-muted); opacity: .6; }
.pw-report:hover, .pw-report:focus-visible { opacity: 1; color: var(--text-feedback-critical, #ed4245); background: rgba(255,255,255,.06); }
.pw-report svg { width: 14px; height: 14px; }
.pw-cover { position: relative; display: flex; flex-direction: column; justify-content: flex-end; min-height: 160px;
  border-radius: 12px; overflow: hidden; background: rgba(255,255,255,.08); }
.pw-cover-image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.pw-cover.pw-has-image .pw-cover-text { background: linear-gradient(transparent, rgba(0,0,0,.7)); color: #fff; }
.pw-cover-text { position: relative; padding: 20px 24px; display: flex; flex-direction: column; gap: 4px; }
.pw-cover-title { font-size: 24px; font-weight: 600; }
.pw-cover-subtitle { font-size: 14px; font-weight: 500; display: -webkit-box; -webkit-line-clamp: 3;
  -webkit-box-orient: vertical; overflow: hidden; }
.pw-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.pw-field { display: flex; align-items: center; gap: 12px; min-width: 0; }
.pw-field-image { flex: none; width: 72px; height: 72px; border-radius: 12px; object-fit: cover; }
.pw-field-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pw-field-title { font-size: 14px; font-weight: 500; }
.pw-field-desc { font-size: 12px; color: var(--text-subtle, var(--text-muted)); }
.pw-clamp { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

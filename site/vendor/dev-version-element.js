/**
 * <dev-version> — Zero-dependency Web Component for Trust the Dev (https://trustthe.dev)
 * Reads /dev.txt (or /.well-known/dev.txt) automatically or renders from HTML attributes.
 * Supports single/multiple developers, organizations, repository/commit metadata, and one-click verification.
 */

const SINGLE_KEYS = {
  spec: 'spec',
  domain: 'domain',
  project: 'project',
  organization: 'organization',
  org: 'organization',
  repository: 'repository',
  repo: 'repository',
  version: 'version',
  commit: 'commit',
  branch: 'branch',
  stack: 'stack',
  humans: 'humans',
  llms: 'llms',
  contact: 'contact',
};

const MULTI_KEYS = {
  developer: 'developers',
  dev: 'developers',
  maintainer: 'developers',
  package: 'packages',
  pkg: 'packages',
};

export function parseDevTxt(raw) {
  const doc = {
    spec: '',
    domain: '',
    project: '',
    organization: '',
    repository: '',
    developers: [],
    version: '',
    commit: '',
    branch: '',
    stack: '',
    humans: '',
    llms: '',
    packages: [],
    contact: '',
  };

  for (const rawLine of String(raw || '').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (!value) continue;

    if (SINGLE_KEYS[key]) {
      doc[SINGLE_KEYS[key]] = value;
    } else if (MULTI_KEYS[key] && !doc[MULTI_KEYS[key]].includes(value)) {
      doc[MULTI_KEYS[key]].push(value);
    }
  }
  return doc;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function labelFromUrl(input) {
  try {
    const url = new URL(input);
    return url.pathname.replace(/^\/+/, '') || url.hostname;
  } catch {
    return String(input || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\/+/, '');
  }
}

function safeHref(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

const STYLES = `
:host {
  --dv-bg: #fcfcfc;
  --dv-border: #e5e5e7;
  --dv-ink: #111113;
  --dv-muted: #6e6e77;
  --dv-pill-bg: #111113;
  --dv-pill-ink: #fcfcfc;
  --dv-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;
  color: var(--dv-ink);
  display: inline-block;
  font-size: 12px;
  line-height: 1.45;
}
@media (prefers-color-scheme: dark) {
  :host {
    --dv-bg: #171719;
    --dv-border: #252529;
    --dv-ink: #f4f4f5;
    --dv-muted: #9b9ba4;
    --dv-pill-bg: #f4f4f5;
    --dv-pill-ink: #121213;
    --dv-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
  }
}
:host([mode="floating"]) {
  position: fixed;
  right: 10px;
  bottom: 0;
  z-index: 9999;
}
.wrap {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: flex-end;
}
:host([mode="inline"]) .wrap {
  width: 100%;
  align-items: stretch;
}
details {
  display: inline-block;
}
summary {
  list-style: none;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  font-size: 11px;
  letter-spacing: 0.03em;
  background: var(--dv-bg);
  color: var(--dv-ink);
  border: 1px solid var(--dv-border);
  border-bottom: 0;
  border-radius: 8px 8px 0 0;
  user-select: none;
}
summary::-webkit-details-marker { display: none; }
.card {
  box-sizing: border-box;
  width: min(92vw, 356px);
  background: var(--dv-bg);
  color: var(--dv-ink);
  border: 1px solid var(--dv-border);
  border-radius: 14px;
  padding: 13px 15px;
  box-shadow: var(--dv-shadow);
}
:host([mode="floating"]) .card {
  position: absolute;
  right: 0;
  bottom: calc(100% + 6px);
  display: none;
}
:host([mode="floating"]) details[open] .card {
  display: block;
}
:host([mode="inline"]) .card {
  width: 100%;
  box-shadow: none;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 11px;
  text-transform: uppercase;
  color: var(--dv-muted);
  padding-bottom: 8px;
  border-bottom: 1px solid var(--dv-border);
}
.links { display: inline-flex; gap: 6px; align-items: center; }
.section { margin-top: 9px; }
.section-label {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--dv-muted);
  margin-bottom: 3px;
}
.row {
  display: flex;
  gap: 8px;
  align-items: baseline;
  margin: 2px 0;
}
.k {
  width: 54px;
  flex-shrink: 0;
  color: var(--dv-muted);
}
.v {
  min-width: 0;
  overflow-wrap: anywhere;
}
.devs {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 8px;
}
a {
  color: var(--dv-ink);
  text-decoration: none;
}
a:hover { text-decoration: underline; }
.foot {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--dv-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 10.5px;
  text-transform: uppercase;
}
.cta {
  background: var(--dv-pill-bg);
  color: var(--dv-pill-ink);
  padding: 2px 9px;
  border-radius: 9999px;
  font-weight: 600;
}
.cta:hover { text-decoration: none; opacity: 0.9; }
`;

export class DevVersionElement extends HTMLElement {
  static get observedAttributes() {
    return [
      'src',
      'mode',
      'version',
      'domain',
      'project',
      'repository',
      'organization',
      'developers',
      'commit',
      'branch',
      'stack',
      'humans',
      'llms',
      'dev-url',
      'trust-url',
      'open',
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._remote = null;
    this._loadedSrc = null;
  }

  connectedCallback() {
    if (!this.hasAttribute('mode')) {
      this.setAttribute('mode', 'floating');
    }
    this._maybeLoadSrc();
    this.render();
  }

  attributeChangedCallback(name) {
    if (name === 'src') {
      this._maybeLoadSrc();
    }
    this.render();
  }

  async _maybeLoadSrc() {
    const src = this.getAttribute('src');
    if (!src || src === this._loadedSrc) return;
    this._loadedSrc = src;
    try {
      const res = await fetch(src, { headers: { Accept: 'text/plain' } });
      if (!res.ok) return;
      const text = await res.text();
      this._remote = parseDevTxt(text);
      this.render();
    } catch {
      // Fall back silently to attributes
    }
  }

  _data() {
    const r = this._remote || {};
    const attrDevs = (this.getAttribute('developers') || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      version: this.getAttribute('version') || r.version || '1.0.0',
      domain: this.getAttribute('domain') || r.domain || '',
      project: this.getAttribute('project') || r.project || '',
      repository: this.getAttribute('repository') || r.repository || '',
      organization: this.getAttribute('organization') || r.organization || '',
      developers: attrDevs.length ? attrDevs : r.developers || [],
      commit: this.getAttribute('commit') || r.commit || '',
      branch: this.getAttribute('branch') || r.branch || '',
      stack: this.getAttribute('stack') || r.stack || '',
      humans: this.getAttribute('humans') || r.humans || '',
      devUrl:
        this.getAttribute('dev-url') ||
        this.getAttribute('trust-url') ||
        this.getAttribute('src') ||
        '/dev.txt',
    };
  }

  render() {
    if (!this.shadowRoot) return;
    const d = this._data();
    const mode = this.getAttribute('mode') || 'floating';
    const isOpen = this.hasAttribute('open');
    const cleanVer = String(d.version).replace(/^v/i, '');
    const repoHref = safeHref(d.repository);
    const orgHref = safeHref(d.organization);
    const devHref = safeHref(d.devUrl);
    const humansHref = safeHref(d.humans);
    const validateHref = d.domain
      ? `https://trustthe.dev/?domain=${encodeURIComponent(d.domain)}`
      : 'https://trustthe.dev';

    const devsHtml = d.developers
      .map((dev) => {
        const href = safeHref(dev);
        const label = `@${escapeHtml(labelFromUrl(dev))}`;
        return href
          ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`
          : `<span>${label}</span>`;
      })
      .join('');

    const cardHtml = `
      <div class="card" role="region" aria-label="Developer build and provenance metadata">
        <div class="head">
          <span>${d.project ? `${escapeHtml(d.project)} · ` : ''}v${escapeHtml(cleanVer)}</span>
          <span class="links">
            ${devHref ? `<a href="${escapeHtml(devHref)}" target="_blank" rel="noopener noreferrer">dev.txt</a>` : ''}
            ${devHref && humansHref ? '<span aria-hidden="true">·</span>' : ''}
            ${humansHref ? `<a href="${escapeHtml(humansHref)}" target="_blank" rel="noopener noreferrer">humans.txt</a>` : ''}
          </span>
        </div>

        <div class="section">
          <div class="section-label">Project</div>
          ${
            repoHref
              ? `<div class="row"><span class="k">Repo:</span><span class="v"><a href="${escapeHtml(repoHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(labelFromUrl(d.repository))}</a></span></div>`
              : ''
          }
          ${
            orgHref
              ? `<div class="row"><span class="k">Org:</span><span class="v"><a href="${escapeHtml(orgHref)}" target="_blank" rel="noopener noreferrer">${escapeHtml(labelFromUrl(d.organization))}</a></span></div>`
              : ''
          }
          ${
            devsHtml
              ? `<div class="row"><span class="k">${d.developers.length > 1 ? 'Devs:' : 'Dev:'}</span><span class="v devs">${devsHtml}</span></div>`
              : ''
          }
        </div>

        ${
          d.branch || d.commit
            ? `<div class="section">
                <div class="section-label">Build</div>
                ${d.branch ? `<div class="row"><span class="k">Branch:</span><span class="v">${repoHref ? `<a href="${escapeHtml(repoHref)}/tree/${escapeHtml(d.branch)}" target="_blank" rel="noopener noreferrer">${escapeHtml(d.branch)}</a>` : escapeHtml(d.branch)}</span></div>` : ''}
                ${d.commit ? `<div class="row"><span class="k">Commit:</span><span class="v">${repoHref ? `<a href="${escapeHtml(repoHref)}/commit/${escapeHtml(d.commit)}" target="_blank" rel="noopener noreferrer">${escapeHtml(d.commit.slice(0, 7))}</a>` : escapeHtml(d.commit.slice(0, 7))}</span></div>` : ''}
              </div>`
            : ''
        }

        ${
          d.stack
            ? `<div class="section">
                <div class="section-label">Stack</div>
                <div class="v" style="color: var(--dv-muted)">${escapeHtml(d.stack)}</div>
              </div>`
            : ''
        }

        <div class="foot">
          <a href="https://trustthe.dev" target="_blank" rel="noopener noreferrer">✓ trustthe.dev</a>
          <a class="cta" href="${escapeHtml(validateHref)}" target="_blank" rel="noopener noreferrer">Verify</a>
        </div>
      </div>
    `;

    const bodyHtml =
      mode === 'inline'
        ? `<div class="wrap">${cardHtml}</div>`
        : `<div class="wrap">
            <details ${isOpen ? 'open' : ''}>
              <summary aria-label="Toggle developer version and provenance information">
                <span aria-hidden="true">✓</span>
                <span>v${escapeHtml(cleanVer)}</span>
              </summary>
              ${cardHtml}
            </details>
          </div>`;

    this.shadowRoot.innerHTML = `<style>${STYLES}</style>${bodyHtml}`;
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('dev-version')) {
  customElements.define('dev-version', DevVersionElement);
}

import { html, render, downloadFile } from '../core/dom.js';
import { t, register, lang } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { loadDataSafe } from '../core/data.js';
import { CDN, SITE } from '../core/site.js';

register({
  pt: {
    cardTool: {
      howTo: 'Baixe o vCard público e gere QR Codes para compartilhar o portfólio ou um link escolhido.',
      downloadVcf: 'Baixar vCard',
      qrTarget: 'URL para o QR Code',
      generate: 'Gerar QR',
      copyUrl: 'Copiar URL',
      empty: 'Gere um QR Code para visualizar.',
      ok: 'QR gerado.',
      error: 'Erro: {message}',
      cdnNote: 'A lib de QR é carregada sob demanda do CDN.'
    }
  },
  en: {
    cardTool: {
      howTo: 'Download the public vCard and generate QR Codes to share the portfolio or a chosen link.',
      downloadVcf: 'Download vCard',
      qrTarget: 'URL for QR Code',
      generate: 'Generate QR',
      copyUrl: 'Copy URL',
      empty: 'Generate a QR Code to preview.',
      ok: 'QR ready.',
      error: 'Error: {message}',
      cdnNote: 'The QR library loads on demand from the CDN.'
    }
  }
});

function buildVCard(profile) {
  const name = profile.name || SITE.name;
  const parts = name.split(/\s+/);
  const last = parts.slice(1).join(' ') || parts[0];
  const first = parts[0];
  const urls = (profile.links || []).map((l) => `URL:${l.url}`);
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${last};${first};;;`,
    `FN:${name}`,
    `TITLE:${profile.headline?.[lang()] || profile.headline?.en || 'Data & AI'}`,
    `ADR;TYPE=HOME:;;${profile.location?.[lang()] || profile.location?.en || ''};;;;`,
    `URL:${SITE.url}`,
    ...urls,
    'END:VCARD'
  ];
  return `${lines.join('\r\n')}\r\n`;
}

let qrModPromise = null;
async function loadQr() {
  if (!qrModPromise) qrModPromise = import(CDN.qrcode);
  return qrModPromise;
}

export async function mount(root) {
  const profile = await loadDataSafe('profile', { name: SITE.name, links: [] });
  let target = SITE.url;
  let svg = '';
  let status = { type: null, message: '' };

  const draw = () => {
    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('cardTool.howTo')}</p></div>
      <p class="hint">${ic('wifi')} ${t('cardTool.cdnNote')}</p>
      <div class="row">
        <button type="button" class="btn btn-primary" id="card-vcf">${ic('download')}${t('cardTool.downloadVcf')}</button>
      </div>
      <div class="field">
        <label class="label" for="card-url">${t('cardTool.qrTarget')}</label>
        <input class="input" id="card-url" value="${target}" spellcheck="false"/>
      </div>
      <div class="row">
        <button type="button" class="btn" id="card-qr">${t('cardTool.generate')}</button>
        <button type="button" class="btn btn-sm" id="card-copy">${ic('copy')}${t('cardTool.copyUrl')}</button>
        <button type="button" class="btn btn-sm" id="card-svg" ${svg ? '' : 'disabled'}>${ic('download')} SVG</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      <div class="mermaid-preview" id="card-out">${svg ? '' : t('cardTool.empty')}</div>
    </div>`);
    const out = root.querySelector('#card-out');
    if (out && svg) out.innerHTML = svg;
    const input = root.querySelector('#card-url');
    if (input) input.value = target;
  };

  const generate = async () => {
    target = root.querySelector('#card-url')?.value?.trim() || target;
    try {
      const mod = await loadQr();
      const qrcode = mod.default || mod;
      const qr = qrcode(0, 'M');
      qr.addData(target);
      qr.make();
      svg = qr.createSvgTag({ scalable: true, margin: 2 });
      status = { type: 'success', message: t('cardTool.ok') };
    } catch (err) {
      svg = '';
      status = { type: 'danger', message: t('cardTool.error', { message: err.message || String(err) }) };
    }
    draw();
  };

  draw();
  generate();

  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'card-vcf') {
      downloadFile('robinson-ferreira.vcf', buildVCard(profile), 'text/vcard;charset=utf-8');
    } else if (id === 'card-qr') generate();
    else if (id === 'card-copy') {
      target = root.querySelector('#card-url')?.value?.trim() || target;
      copyText(target);
    } else if (id === 'card-svg' && svg) downloadFile('qr.svg', svg, 'image/svg+xml');
  });
}

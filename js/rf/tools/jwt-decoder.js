import { html, render, downloadFile } from '../core/dom.js';
import { t, register } from '../core/i18n.js';
import { ic } from '../core/icons.js';
import { copyText } from '../core/ui.js';
import { highlightJson } from '../lib/json.js';
import { decodeJwt } from '../lib/jwt.js';

register({
  pt: {
    jwtTool: {
      howTo: 'Cole um JWT para ver header e payload. A assinatura não é validada — apenas decodificação local.',
      input: 'Token JWT',
      header: 'Header',
      payload: 'Payload',
      signature: 'Assinatura',
      decode: 'Decodificar',
      example: 'Exemplo',
      warning: 'Somente decodificação. A assinatura não é verificada.',
      expired: 'Token expirado (exp).',
      notBefore: 'Token ainda não válido (nbf).',
      ok: 'Token decodificado.',
      empty: 'Cole um JWT para começar.',
      noSig: 'Sem assinatura.',
      error: 'Erro: {message}',
      exp: 'Expira',
      iat: 'Emitido',
      nbf: 'Não antes'
    }
  },
  en: {
    jwtTool: {
      howTo: 'Paste a JWT to inspect header and payload. The signature is not validated — local decode only.',
      input: 'JWT token',
      header: 'Header',
      payload: 'Payload',
      signature: 'Signature',
      decode: 'Decode',
      example: 'Example',
      warning: 'Decode only. Signature is not verified.',
      expired: 'Token expired (exp).',
      notBefore: 'Token not yet valid (nbf).',
      ok: 'Token decoded.',
      empty: 'Paste a JWT to get started.',
      noSig: 'No signature.',
      error: 'Error: {message}',
      exp: 'Expires',
      iat: 'Issued',
      nbf: 'Not before'
    }
  }
});

const EXAMPLE = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJyZiIsIm5hbWUiOiJSb2JpbnNvbiBGZXJyZWlyYSIsImlhdCI6MTczMjQwMDAwMCwiZXhwIjoyMDAwMDAwMDAwfQ.signature';

export function mount(root) {
  let draft = '';
  let result = null;
  let status = { type: null, message: '' };

  const pretty = (obj) => JSON.stringify(obj, null, 2);

  const draw = () => {
    const metaBits = [];
    if (result?.ok) {
      if (result.meta.exp) metaBits.push(`${t('jwtTool.exp')}: ${result.meta.exp}`);
      if (result.meta.iat) metaBits.push(`${t('jwtTool.iat')}: ${result.meta.iat}`);
      if (result.meta.nbf) metaBits.push(`${t('jwtTool.nbf')}: ${result.meta.nbf}`);
    }

    render(root, html`<div class="tool-layout">
      <div class="notice notice-info"><p>${t('jwtTool.howTo')}</p></div>
      <div class="notice notice-warning"><p>${ic('shield')} ${t('jwtTool.warning')}</p></div>
      <p class="hint">${ic('shield')} ${t('common.privacyLocal')}</p>
      <div class="field">
        <label class="label" for="jwt-in">${t('jwtTool.input')}</label>
        <textarea class="textarea code" id="jwt-in" rows="5" spellcheck="false" placeholder="eyJhbGciOi..."></textarea>
      </div>
      <div class="row">
        <button type="button" class="btn btn-primary" id="jwt-decode">${t('jwtTool.decode')}</button>
        <button type="button" class="btn btn-ghost" id="jwt-example">${t('jwtTool.example')}</button>
        <button type="button" class="btn btn-ghost" id="jwt-clear">${t('common.clear')}</button>
        <button type="button" class="btn btn-sm" id="jwt-copy" ${result?.ok ? '' : 'disabled'}>${ic('copy')}${t('common.copy')}</button>
        <button type="button" class="btn btn-sm" id="jwt-download" ${result?.ok ? '' : 'disabled'}>${ic('download')}${t('common.download')}</button>
      </div>
      ${status.message ? html`<div class="notice notice-${status.type || 'info'}" role="status">${status.message}</div>` : ''}
      ${metaBits.length ? html`<p class="hint">${metaBits.join(' · ')}</p>` : ''}
      <div class="tool-grid">
        <div class="field">
          <label class="label">${t('jwtTool.header')}</label>
          <pre class="code-block wrap" id="jwt-header"></pre>
        </div>
        <div class="field">
          <label class="label">${t('jwtTool.payload')}</label>
          <pre class="code-block wrap" id="jwt-payload"></pre>
        </div>
      </div>
      <div class="field">
        <label class="label">${t('jwtTool.signature')}</label>
        <pre class="code-block wrap" id="jwt-sig"></pre>
      </div>
    </div>`);

    const area = root.querySelector('#jwt-in');
    if (area) area.value = draft;
    const setBlock = (id, text, highlighted = false) => {
      const el = root.querySelector(id);
      if (!el) return;
      if (!text) {
        el.textContent = t('jwtTool.empty');
        return;
      }
      if (highlighted) el.innerHTML = `<code>${highlightJson(text)}</code>`;
      else el.textContent = text;
    };
    if (result?.ok) {
      setBlock('#jwt-header', pretty(result.header), true);
      setBlock('#jwt-payload', pretty(result.payload), true);
      setBlock('#jwt-sig', result.signature || t('jwtTool.noSig'));
    } else {
      setBlock('#jwt-header', '');
      setBlock('#jwt-payload', '');
      setBlock('#jwt-sig', '');
    }
  };

  const apply = (token) => {
    draft = token;
    const decoded = decodeJwt(token);
    if (!decoded.ok) {
      result = null;
      status = { type: 'danger', message: t('jwtTool.error', { message: decoded.error }) };
      draw();
      return;
    }
    result = decoded;
    let type = 'success';
    let message = t('jwtTool.ok');
    if (decoded.meta.expired) {
      type = 'warning';
      message = t('jwtTool.expired');
    } else if (decoded.meta.notBefore) {
      type = 'warning';
      message = t('jwtTool.notBefore');
    }
    status = { type, message };
    draw();
  };

  draw();

  root.addEventListener('input', (e) => {
    if (e.target.id === 'jwt-in') draft = e.target.value;
  });

  root.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.id;
    draft = root.querySelector('#jwt-in')?.value ?? draft;
    if (id === 'jwt-decode') apply(draft);
    else if (id === 'jwt-example') apply(EXAMPLE);
    else if (id === 'jwt-clear') {
      draft = '';
      result = null;
      status = { type: null, message: '' };
      draw();
    } else if (id === 'jwt-copy' && result?.ok) {
      copyText(JSON.stringify({ header: result.header, payload: result.payload }, null, 2));
    } else if (id === 'jwt-download' && result?.ok) {
      downloadFile('jwt-decoded.json', JSON.stringify({ header: result.header, payload: result.payload, signature: result.signature }, null, 2), 'application/json');
    }
  });
}

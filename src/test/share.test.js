import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildShareUrl,
  decodeShare,
  encodeShare,
  readShareFromLocation,
} from '../utils/share';
import { DEFAULT_CONFIG, EMPTY_RESULTS } from '../utils/calculations';

function toBase64Url(value) {
  return btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const customConfig = {
  libertadoresDirect: 6,
  libertadoresPrelim: 1,
  sudamericana: 5,
  gremioCopaBrasil: false,
};

describe('encodeShare / decodeShare', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('faz ida e volta de resultados e configuração', () => {
    const results = {
      ...EMPTY_RESULTS,
      m1: { home: 3, away: 1 },
      m5: { home: 0, away: 0 },
      m10: { home: 4, away: 2 },
    };

    const decoded = decodeShare(encodeShare({ results, config: customConfig }));

    expect(decoded).not.toBeNull();
    expect(decoded.results).toEqual(results);
    expect(decoded.config).toEqual(customConfig);
  });

  it('gera um token seguro para URL', () => {
    const token = encodeShare({ results: EMPTY_RESULTS, config: DEFAULT_CONFIG });
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(token).not.toContain('=');
    expect(token).not.toContain('+');
    expect(token).not.toContain('/');
  });

  it('preserva o estado vazio', () => {
    const decoded = decodeShare(encodeShare({ results: EMPTY_RESULTS, config: DEFAULT_CONFIG }));
    expect(decoded.results).toEqual(EMPTY_RESULTS);
  });

  it('rejeita tokens vazios, lixo e versões desconhecidas', () => {
    expect(decodeShare(null)).toBeNull();
    expect(decodeShare('')).toBeNull();
    expect(decodeShare('nao-e-um-token')).toBeNull();

    const wrongVersion = toBase64Url(JSON.stringify({ v: 2, r: [] }));
    expect(decodeShare(wrongVersion)).toBeNull();

    const missingArray = toBase64Url(JSON.stringify({ v: 1, r: 'x' }));
    expect(decodeShare(missingArray)).toBeNull();
  });

  it('ignora placares malformados ou fora do intervalo', () => {
    const payload = {
      v: 1,
      r: ['2-1', '-1-0', '100-1', '1.5-0', 'abc', null, '0-0'],
      c: {},
    };
    const decoded = decodeShare(toBase64Url(JSON.stringify(payload)));

    expect(decoded).not.toBeNull();
    expect(decoded.results.m1).toEqual({ home: 2, away: 1 });
    expect(decoded.results.m2).toBeNull();
    expect(decoded.results.m3).toBeNull();
    expect(decoded.results.m4).toBeNull();
    expect(decoded.results.m5).toBeNull();
    expect(decoded.results.m6).toBeNull();
    expect(decoded.results.m7).toEqual({ home: 0, away: 0 });
    expect(decoded.config).toEqual(DEFAULT_CONFIG);
  });

  it('usa a configuração padrão quando o payload não traz configuração', () => {
    const payload = { v: 1, r: [] };
    const decoded = decodeShare(toBase64Url(JSON.stringify(payload)));
    expect(decoded.config).toEqual(DEFAULT_CONFIG);
  });
});

describe('links compartilháveis', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('monta a URL no formato de rota hash', () => {
    vi.stubGlobal('window', {
      location: { origin: 'https://example.com', pathname: '/app/', hash: '' },
    });
    expect(buildShareUrl('token123')).toBe(
      'https://example.com/app/#/simulador?c=token123',
    );
  });

  it('lê e decodifica o token a partir do hash', () => {
    const results = { ...EMPTY_RESULTS, m2: { home: 1, away: 0 } };
    const token = encodeShare({ results, config: DEFAULT_CONFIG });
    const decoded = readShareFromLocation(`#/simulador?c=${token}`);

    expect(decoded).not.toBeNull();
    expect(decoded.results).toEqual(results);
  });

  it('retorna nulo quando o hash não tem cenário ou é inválido', () => {
    expect(readShareFromLocation('#/simulador')).toBeNull();
    expect(readShareFromLocation('#/simulador?c=lixo')).toBeNull();
    expect(readShareFromLocation('')).toBeNull();
  });
});

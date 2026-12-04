import { describe, expect, it } from 'vitest';
import { buildQrPayload, generateQrMatrix } from './qrPayload';

describe('qrPayload', () => {
  it('builds submission link and escaped Wi-Fi QR payloads', () => {
    const link = buildQrPayload({
      qrMode: 'link',
      qrUrl: 'https://sustain-iq.dev/submit',
      qrWifiSsid: 'Ignored',
      qrWifiPassword: '',
      qrWifiSecurity: 'WPA',
    });
    expect(link).toBe('https://sustain-iq.dev/submit');

    const wifi = buildQrPayload({
      qrMode: 'wifi',
      qrUrl: '',
      qrWifiSsid: 'Sustain;IQ',
      qrWifiPassword: 'craft:2026',
      qrWifiSecurity: 'WPA',
    });
    expect(wifi).toBe('WIFI:T:WPA;S:Sustain\\;IQ;P:craft\\:2026;;');

    const openWifi = buildQrPayload({
      qrMode: 'wifi',
      qrUrl: '',
      qrWifiSsid: 'OpenGuest',
      qrWifiPassword: '',
      qrWifiSecurity: 'nopass',
    });
    expect(openWifi).toBe('WIFI:T:nopass;S:OpenGuest;;');
  });

  it('generates a valid offline QR matrix', () => {
    const matrix = generateQrMatrix('https://sustain-iq.vercel.app');
    expect(matrix.size).toBeGreaterThanOrEqual(21);
    expect(matrix.darkCells.length).toBeGreaterThan(50);
  });
});

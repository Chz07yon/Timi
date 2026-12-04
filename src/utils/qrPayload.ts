import QRCode from 'qrcode';
import type { QrMode, WifiSecurity } from '../sync/SyncAdapter';

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

export function buildQrPayload(params: {
  qrMode: QrMode;
  qrUrl: string;
  qrWifiSsid: string;
  qrWifiPassword: string;
  qrWifiSecurity: WifiSecurity;
}): string {
  if (params.qrMode === 'wifi') {
    const ssid = escapeWifiField(params.qrWifiSsid.trim() || 'Hackathon-WiFi');
    const security = params.qrWifiSecurity;
    if (security === 'nopass') {
      return `WIFI:T:nopass;S:${ssid};;`;
    }
    const pass = escapeWifiField(params.qrWifiPassword);
    return `WIFI:T:${security};S:${ssid};P:${pass};;`;
  }

  return params.qrUrl.trim() || 'https://sustain-iq.vercel.app';
}

export interface QrMatrix {
  size: number;
  darkCells: Array<{ x: number; y: number }>;
}

/**
 * Generates an offline QR matrix using the qrcode library (zero network calls).
 */
export function generateQrMatrix(payload: string): QrMatrix {
  const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const darkCells: Array<{ x: number; y: number }> = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (qr.modules.get(x, y)) {
        darkCells.push({ x, y });
      }
    }
  }

  return { size, darkCells };
}

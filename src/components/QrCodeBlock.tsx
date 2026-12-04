import { useMemo } from 'react';
import { useSettingsStore } from '../store/useSettingsStore';
import { useThemeStore } from '../store/useThemeStore';
import { buildQrPayload, generateQrMatrix } from '../utils/qrPayload';

export function QrCodeBlock() {
  const theme = useThemeStore((s) => s.theme);
  const qrMode = useSettingsStore((s) => s.qrMode);
  const qrLabel = useSettingsStore((s) => s.qrLabel);
  const qrUrl = useSettingsStore((s) => s.qrUrl);
  const qrWifiSsid = useSettingsStore((s) => s.qrWifiSsid);
  const qrWifiPassword = useSettingsStore((s) => s.qrWifiPassword);
  const qrWifiSecurity = useSettingsStore((s) => s.qrWifiSecurity);

  const payload = buildQrPayload({
    qrMode,
    qrUrl,
    qrWifiSsid,
    qrWifiPassword,
    qrWifiSecurity,
  });

  const matrix = useMemo(() => generateQrMatrix(payload), [payload]);
  const caption =
    qrLabel.trim() ||
    (qrMode === 'wifi' ? theme.labels.qrWifiModeLabel : theme.labels.qrLinkModeLabel);

  return (
    <aside className="qr-block-card" data-testid="qr-code-block" aria-label={caption}>
      <div className="qr-matrix-frame">
        <svg
          className="qr-matrix-svg pixel-art-layer"
          viewBox={`-2 -2 ${matrix.size + 4} ${matrix.size + 4}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={caption}
        >
          <rect
            x={-2}
            y={-2}
            width={matrix.size + 4}
            height={matrix.size + 4}
            fill={theme.colors.text}
          />
          {matrix.darkCells.map((cell) => (
            <rect
              key={`${cell.x}-${cell.y}`}
              x={cell.x}
              y={cell.y}
              width={1}
              height={1}
              fill={theme.colors.textShadow}
            />
          ))}
        </svg>
      </div>
      <div className="qr-block-caption">{caption}</div>
    </aside>
  );
}

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ImageResponse } from 'next/og';

export const runtime = 'nodejs';
export const alt = 'Nakama, le Doctolib du coaching sportif';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const svg = readFileSync(
    join(process.cwd(), 'public/logos/nakama-primaire.svg'),
    'utf-8',
  );
  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 30% 30%, #131313 0%, #0A0A0A 70%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '64px 96px',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <img src={dataUrl} width={160} height={160} alt="" style={{ marginBottom: 40 }} />
      <div
        style={{
          fontSize: 76,
          fontWeight: 800,
          color: '#F5F5F5',
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          maxWidth: 960,
          textAlign: 'center',
        }}
      >
        Le Doctolib du coaching sportif
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 400,
          color: '#A0A0A0',
          marginTop: 28,
          maxWidth: 880,
          lineHeight: 1.3,
          textAlign: 'center',
        }}
      >
        Matching comportemental, réservation simple, progression suivie.
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 48,
          right: 96,
          fontSize: 20,
          color: '#6B6B6B',
          fontWeight: 500,
        }}
      >
        nakama.tech
      </div>
    </div>,
    { ...size },
  );
}

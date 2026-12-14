import { ImageResponse } from 'next/og';
import { personalInfo } from '@/data/portfolio';

export const alt = 'Vignesh Gopikrishnan · Full-Stack Engineer · AI Infrastructure & Developer Tools';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Default social card, generated at build time. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'radial-gradient(90% 90% at 0% 0%, #1b2a55 0%, #09090b 60%)',
          color: '#ededef',
          fontFamily: 'monospace',
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, color: '#80808a' }}>
          <span style={{ color: '#5b8cff' }}>~</span>/vignesh
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 190, fontWeight: 700, letterSpacing: -12, lineHeight: 0.9, fontFamily: 'sans-serif' }}>
            vignesh
          </div>
          <div style={{ display: 'flex', fontSize: 36, marginTop: 24 }}>
            <span style={{ color: '#5b8cff', marginRight: 16 }}>&gt;</span>
            {personalInfo.role.toLowerCase()}
          </div>
          <div style={{ display: 'flex', fontSize: 26, marginTop: 14, color: '#a1a1aa' }}>
            {personalInfo.specialization.toLowerCase()}
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: 26, color: '#a1a1aa' }}>
          maintainer of Fossel · MCP tooling · open-source contributor
        </div>
      </div>
    ),
    size,
  );
}

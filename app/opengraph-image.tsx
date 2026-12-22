import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'NiZ Academy — Learn. Prove. Get hired.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 80, background: '#FFFFFF', color: '#0B0F14', fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', fontSize: 44, fontWeight: 800, color: '#0B1A5C' }}>NiZACADEMY</div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 110, fontWeight: 900, lineHeight: 1.02, marginTop: 40 }}>
          <span>Learn. Prove.</span>
          <span style={{ color: '#2F5BFF' }}>Get hired.</span>
        </div>
        <div style={{ display: 'flex', marginTop: 36, fontSize: 34, color: '#0B1A5C' }}>14 courses · pass at 80/100 · Lesson 1 free</div>
        <div style={{ display: 'flex', width: 220, height: 16, background: '#D4F53C', borderRadius: 999, marginTop: 36 }} />
      </div>
    ),
    size,
  );
}

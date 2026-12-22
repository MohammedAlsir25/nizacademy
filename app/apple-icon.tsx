import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#2F5BFF',
          borderRadius: '36px',
        }}
      >
        <div style={{display:'flex',color:'#FFFFFF',fontSize:64,fontWeight:800}}>N<span style={{color:'#D4F53C'}}>i</span>Z</div>
      </div>
    ),
    {
      ...size,
    }
  );
}

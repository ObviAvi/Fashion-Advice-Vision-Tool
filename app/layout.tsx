// app/layout.tsx
import './globals.css';

export const metadata = {
  title: 'Outfit Recommender',
  description: 'Spin 360° to analyze outfit',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="hero">
            <h1>Outfit Recommender</h1>
            <p>Click capture and slowly turn so the camera sees your outfit</p>
          </header>
          <div className="card" style={{ width: '100%' }}>
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}

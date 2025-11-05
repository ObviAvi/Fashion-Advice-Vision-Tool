// app/camera/CameraClient.tsx
'use client';

import { useRef, useState, useEffect } from 'react';

type Props = {
  onCapture: (framesBase64: string[]) => void;
  onCaptureDone?: () => void;
};

export default function CameraClient({ onCapture, onCaptureDone }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [streamStarted, setStreamStarted] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [facing, setFacing] = useState<'environment' | 'user'>('environment');
  const [captureProgress, setCaptureProgress] = useState<number>(0);

  useEffect(() => {
    return () => stopStream();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopStream() {
    const s = streamRef.current;
    if (!s) return;
    s.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStreamStarted(false);
  }

  async function startCamera(prefFacing: 'environment' | 'user' = 'environment') {
    try {
      stopStream();
      const constraints: MediaStreamConstraints = {
        video: { facingMode: { exact: prefFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      };

      // try exact facingMode first, fallback to ideal if exact fails
      let stream: MediaStream | null = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (_) {
        // second attempt with ideal (more compatible)
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: prefFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        videoRef.current.playsInline = true;
        await videoRef.current.play();
      }
      setStreamStarted(true);
      setFacing(prefFacing);
    } catch (err) {
      console.error('Camera error', err);
      alert('Unable to access camera. Check permissions and try again.');
    }
  }

  async function flipCamera() {
    const next = facing === 'environment' ? 'user' : 'environment';
    await startCamera(next);
  }

  async function captureFrames({ count = 5, intervalMs = 800 } = {}) {
    if (!streamStarted) await startCamera(facing);
    setCapturing(true);
    setCaptureProgress(0);
    const frames: string[] = [];
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
  canvas.width = 960;
  canvas.height = 720;

    // Add a 1-second delay before first capture
    await new Promise(resolve => setTimeout(resolve, 1000));

    for (let i = 0; i < count; i++) {
      await new Promise(requestAnimationFrame);
      ctx.drawImage(videoRef.current!, 0, 0, canvas.width, canvas.height);
      const downCanvas = document.createElement('canvas');
  const w = 720;
  const h = Math.round((canvas.height / canvas.width) * w);
  downCanvas.width = w;
  downCanvas.height = h;
  downCanvas.getContext('2d')!.drawImage(canvas, 0, 0, w, h);
      const dataUrl = downCanvas.toDataURL('image/png', 0.8);
      frames.push(dataUrl.split(',')[1]);
      setCaptureProgress(i + 1);
      if (i < count - 1) {
        await new Promise(resolve => setTimeout(resolve, intervalMs));
      }
    }
    setCapturing(false);
    setCaptureProgress(0);
    onCapture(frames);
    if (onCaptureDone) onCaptureDone();
  }

  return (
    <div className="camera-wrap" style={{ width: '100%' }}>
      <video ref={videoRef} className="camera-video" playsInline muted autoPlay />
      <div className="controls" style={{ alignItems: 'center' }}>
        <button className="glass-btn" onClick={() => startCamera('environment')} disabled={streamStarted}>
          Start Camera
        </button>

        <button className="glass-btn" onClick={flipCamera} disabled={!streamStarted} title="Flip camera">
          Flip Camera
        </button>

        <div style={{ flex: 1 }} />

        <button
          className="glass-btn"
          onClick={() => captureFrames({ count: 5, intervalMs: 800 })}
          disabled={!streamStarted || capturing}
        >
          {capturing ? `Capturing... (${captureProgress}/5)` : 'Capture Outfit (spin 360°)'}
        </button>
      </div>

      {capturing && (
        <div style={{ marginTop: 8, textAlign: 'center', fontSize: 14 }}>
          Capturing image {captureProgress} of 5... Please rotate slowly.
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}

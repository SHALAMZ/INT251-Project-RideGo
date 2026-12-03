import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

// Custom hook: starts the device camera and calls onScan with the QR text
export function useQrScanner(elementId: string, onScan: (text: string) => void) {
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const onScanRef = useRef(onScan);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');

  onScanRef.current = onScan;

  async function stop() {
    if (scannerRef.current?.isScanning) await scannerRef.current.stop();
    setIsScanning(false);
  }

  async function start() {
    setError('');
    try {
      scannerRef.current ??= new Html5Qrcode(elementId);
      await scannerRef.current.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 220 },
        (text) => {
          void stop();
          onScanRef.current(text);
        },
        () => {}, // ignore "no QR found" frames
      );
      setIsScanning(true);
    } catch {
      setError('ไม่สามารถเปิดกล้องได้ กรุณากรอกรหัสการจองแทน');
    }
  }

  // Turn the camera off when leaving the page
  useEffect(() => {
    return () => {
      if (scannerRef.current?.isScanning) void scannerRef.current.stop();
    };
  }, []);

  return { isScanning, error, start, stop };
}

import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import toast from "react-hot-toast";
import { FaQrcode, FaCheckCircle } from "react-icons/fa";
import api from "../../services/api";

const Attendance = () => {
  const scannerRef = useRef(null);
  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const startScanner = () => {
    setScanning(true);
    setTimeout(() => {
      const scanner = new Html5QrcodeScanner("qr-reader", {
        fps: 10,
        qrbox: { width: 250, height: 250 },
      });

      scanner.render(
        async (decodedText) => {
          try {
            const { data } = await api.post("/attendance/scan-qr", { qrData: decodedText });
            setLastResult({ success: true, ...data });
            toast.success("Attendance marked!");
          } catch (err) {
            setLastResult({ success: false, message: err.response?.data?.message });
            toast.error(err.response?.data?.message || "Invalid ticket");
          }
        },
        () => {
          // ignore scan failures (fires continuously while searching for a code)
        }
      );

      scannerRef.current = scanner;
    }, 100);
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(() => {});
      scannerRef.current = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
      }
    };
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Attendance — Scan QR</h1>

      <div className="card p-6 max-w-lg">
        {!scanning ? (
          <button onClick={startScanner} className="btn-primary w-full flex items-center justify-center gap-2">
            <FaQrcode /> Start QR Scanner
          </button>
        ) : (
          <>
            <div id="qr-reader" className="mb-4"></div>
            <button onClick={stopScanner} className="btn-outline w-full">
              Stop Scanner
            </button>
          </>
        )}

        {lastResult && (
          <div
            className={`mt-6 p-4 rounded-lg text-sm ${
              lastResult.success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
            }`}
          >
            {lastResult.success ? (
              <div className="flex items-start gap-2">
                <FaCheckCircle className="mt-0.5" />
                <div>
                  <p className="font-semibold">{lastResult.registration.userId?.name}</p>
                  <p>{lastResult.registration.eventId?.title}</p>
                  <p className="text-xs mt-1">Marked at {new Date(lastResult.registration.attendedAt).toLocaleTimeString()}</p>
                </div>
              </div>
            ) : (
              <p>{lastResult.message}</p>
            )}
          </div>
        )}
      </div>

      <p className="text-sm text-gray-500 mt-4 max-w-lg">
        Tip: Point the camera at the attendee's QR ticket. Attendance is marked instantly and duplicate scans are rejected automatically.
      </p>
    </div>
  );
};

export default Attendance;

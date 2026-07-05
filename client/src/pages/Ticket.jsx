import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { FaDownload, FaMapMarkerAlt, FaCalendar, FaClock } from "react-icons/fa";
import api from "../services/api";
import Loader from "../components/Loader";

const Ticket = () => {
  const { id } = useParams();
  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);
  const ticketRef = useRef();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get(`/registrations/${id}`);
        setRegistration(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleDownload = () => {
    // Downloads the QR code image directly (base64 data URL)
    const link = document.createElement("a");
    link.href = registration.qrCode;
    link.download = `ticket-${registration.ticketId}.png`;
    link.click();
  };

  if (loading) return <Loader />;
  if (!registration) return <p className="text-center py-20 text-gray-500">Ticket not found</p>;

  const event = registration.eventId;

  return (
    <div className="max-w-md mx-auto px-4 py-10">
      <div ref={ticketRef} className="card p-8 text-center border-2 border-dashed border-primary-200">
        <h2 className="text-xl font-bold text-gray-800">{event.title}</h2>
        <p className="text-sm text-gray-500 mt-1">e-Ticket / Entry Pass</p>

        <div className="my-6 flex justify-center">
          <img src={registration.qrCode} alt="QR Ticket" className="w-56 h-56" />
        </div>

        <div className="text-left space-y-2 text-sm text-gray-600 border-t pt-4">
          <p className="flex items-center gap-2">
            <FaCalendar className="text-primary-500" />
            {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
          <p className="flex items-center gap-2">
            <FaClock className="text-primary-500" /> {event.time}
          </p>
          <p className="flex items-center gap-2">
            <FaMapMarkerAlt className="text-primary-500" /> {event.venue}
          </p>
        </div>

        <div className="mt-4 text-xs text-gray-400 break-all">
          Ticket ID: {registration.ticketId}
        </div>
      </div>

      <button onClick={handleDownload} className="btn-primary w-full mt-6 flex items-center justify-center gap-2">
        <FaDownload /> Download QR Ticket
      </button>
    </div>
  );
};

export default Ticket;

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaMapMarkerAlt, FaCalendar, FaTicketAlt, FaCertificate } from "react-icons/fa";
import api, { SERVER_URL } from "../services/api";
import Loader from "../components/Loader";

const MyRegistrations = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await api.get("/registrations/my-events");
        setRegistrations(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Registrations</h1>

      {registrations.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 mb-4">You haven't registered for any events yet.</p>
          <Link to="/events" className="btn-primary">
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {registrations.map((reg) => {
            const event = reg.eventId;
            if (!event) return null;
            const imageUrl = event.image ? `${SERVER_URL}${event.image}` : null;
            return (
              <div key={reg._id} className="card p-4 flex flex-col sm:flex-row gap-4 items-center">
                <div className="w-full sm:w-32 h-24 rounded-lg bg-primary-50 overflow-hidden shrink-0">
                  {imageUrl && <img src={imageUrl} alt={event.title} className="w-full h-full object-cover" />}
                </div>

                <div className="flex-1 w-full">
                  <h3 className="font-semibold text-gray-800">{event.title}</h3>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 mt-1">
                    <span className="flex items-center gap-1">
                      <FaCalendar /> {new Date(event.date).toLocaleDateString("en-IN")}
                    </span>
                    <span className="flex items-center gap-1">
                      <FaMapMarkerAlt /> {event.venue}
                    </span>
                  </div>
                  <span
                    className={`inline-block mt-2 text-xs font-semibold px-2 py-1 rounded-full ${
                      reg.attended ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {reg.attended ? "Attended ✓" : "Not attended yet"}
                  </span>
                </div>

                <div className="flex gap-2 w-full sm:w-auto">
                  <Link to={`/ticket/${reg._id}`} className="btn-outline flex items-center gap-2 flex-1 justify-center">
                    <FaTicketAlt /> Ticket
                  </Link>
                  {reg.attended && (
                    <Link
                      to={`/certificate/${reg._id}`}
                      className="btn-primary flex items-center gap-2 flex-1 justify-center"
                    >
                      <FaCertificate /> Certificate
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRegistrations;

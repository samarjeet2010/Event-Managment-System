import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { FaMapMarkerAlt, FaCalendar, FaClock, FaUsers, FaStar } from "react-icons/fa";
import api, { SERVER_URL } from "../services/api";
import Loader from "../components/Loader";
import CountdownTimer from "../components/CountdownTimer";
import { useAuth } from "../context/AuthContext";

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [myRating, setMyRating] = useState(0);
  const [comment, setComment] = useState("");
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchEvent = async () => {
    try {
      const { data } = await api.get(`/events/${id}`);
      setEvent(data);
    } catch (err) {
      toast.error("Event not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleRegister = async () => {
    if (!user) {
      toast.error("Please login to register");
      navigate("/login");
      return;
    }
    setRegistering(true);
    try {
      await api.post("/registrations/register-event", { eventId: id });
      toast.success("Registered! Check your email for the QR ticket 🎟️");
      navigate("/my-registrations");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setRegistering(false);
    }
  };

  const handleRate = async () => {
    if (myRating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    try {
      await api.post(`/events/${id}/rate`, { rating: myRating, comment });
      toast.success("Thanks for your feedback!");
      fetchEvent();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit rating");
    }
  };

  if (loading) return <Loader />;
  if (!event) return <p className="text-center py-20 text-gray-500">Event not found</p>;

  const imageUrl = event.image ? `${SERVER_URL}${event.image}` : null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="card overflow-hidden">
        <div className="h-64 bg-gradient-to-br from-primary-100 to-primary-50">
          {imageUrl && <img src={imageUrl} alt={event.title} className="w-full h-full object-cover" />}
        </div>

        <div className="p-8">
          <div className="flex flex-wrap justify-between items-start gap-4">
            <div>
              <span className="text-xs font-semibold text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                {event.category}
              </span>
              <h1 className="text-3xl font-bold text-gray-800 mt-2">{event.title}</h1>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-amber-500 justify-end">
                <FaStar /> {event.avgRating > 0 ? event.avgRating : "No ratings yet"}
              </div>
              <p className="text-sm text-gray-500 mt-1">{event.seatsAvailable} seats left of {event.seats}</p>
            </div>
          </div>

          <p className="text-gray-600 mt-4 leading-relaxed">{event.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <div className="flex items-center gap-2 text-gray-700">
              <FaCalendar className="text-primary-500" />
              {new Date(event.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <FaClock className="text-primary-500" /> {event.time}
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <FaMapMarkerAlt className="text-primary-500" /> {event.venue}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm text-gray-500 mb-2">Time remaining:</p>
            <CountdownTimer date={event.date} />
          </div>

          <div className="mt-8 flex items-center gap-4">
            <button
              onClick={handleRegister}
              disabled={registering || event.seatsAvailable <= 0}
              className="btn-primary px-8 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {event.seatsAvailable <= 0
                ? "Sold Out"
                : registering
                ? "Registering..."
                : "Register for this Event"}
            </button>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              <FaUsers /> {event.seats - event.seatsAvailable} registered
            </span>
          </div>

          {user && (
            <div className="mt-10 border-t pt-6">
              <h3 className="font-semibold text-gray-800 mb-3">Rate this event</h3>
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((star) => (
                  <FaStar
                    key={star}
                    size={22}
                    className={`cursor-pointer ${star <= myRating ? "text-amber-400" : "text-gray-300"}`}
                    onClick={() => setMyRating(star)}
                  />
                ))}
              </div>
              <textarea
                className="input-field"
                rows={2}
                placeholder="Share your feedback (optional)"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button onClick={handleRate} className="btn-outline mt-3">
                Submit Feedback
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetails;

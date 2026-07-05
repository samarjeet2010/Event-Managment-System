import { Link } from "react-router-dom";
import { FaMapMarkerAlt, FaCalendar, FaHeart, FaRegHeart, FaStar } from "react-icons/fa";
import { SERVER_URL } from "../services/api";

const EventCard = ({ event, isWishlisted, onToggleWishlist }) => {
  const imageUrl = event.image ? `${SERVER_URL}${event.image}` : null;

  return (
    <div className="card overflow-hidden hover:shadow-lg transition-shadow duration-200 group">
      <div className="relative h-44 bg-gradient-to-br from-primary-100 to-primary-50 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={event.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-primary-300 text-5xl font-bold">
            {event.title?.[0]}
          </div>
        )}

        <span className="absolute top-3 left-3 bg-white/90 text-primary-700 text-xs font-semibold px-2 py-1 rounded-full">
          {event.category}
        </span>

        {onToggleWishlist && (
          <button
            onClick={() => onToggleWishlist(event._id)}
            className="absolute top-3 right-3 bg-white/90 p-2 rounded-full hover:scale-110 transition-transform"
          >
            {isWishlisted ? (
              <FaHeart className="text-red-500" />
            ) : (
              <FaRegHeart className="text-gray-500" />
            )}
          </button>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-800 line-clamp-1">{event.title}</h3>

        <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
          <FaCalendar className="text-primary-500" />
          {new Date(event.date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
          <FaMapMarkerAlt className="text-primary-500" />
          <span className="line-clamp-1">{event.venue}</span>
        </div>

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1 text-sm text-amber-500">
            <FaStar />
            {event.avgRating > 0 ? event.avgRating : "New"}
          </div>
          <span className="text-xs text-gray-500">
            {event.seatsAvailable} / {event.seats} seats left
          </span>
        </div>

        <Link
          to={`/events/${event._id}`}
          className="btn-primary w-full text-center block mt-4"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default EventCard;

import { useEffect, useState, useCallback } from "react";
import { FaSearch } from "react-icons/fa";
import api from "../services/api";
import EventCard from "../components/EventCard";
import Loader from "../components/Loader";
import { useAuth } from "../context/AuthContext";

const categories = ["All", "Technology", "Business", "Music", "Sports", "Education", "Arts", "Other"];

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [wishlist, setWishlist] = useState([]);
  const { user } = useAuth();

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (category !== "All") params.set("category", category);
      params.set("page", page);
      params.set("limit", 9);

      const { data } = await api.get(`/events?${params.toString()}`);
      setEvents(data.events);
      setPages(data.pages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!user) return;
      try {
        const { data } = await api.get("/auth/profile");
        setWishlist(data.wishlist.map((e) => e._id || e));
      } catch (err) {
        console.error(err);
      }
    };
    fetchWishlist();
  }, [user]);

  const handleToggleWishlist = async (eventId) => {
    try {
      const { data } = await api.post(`/events/${eventId}/wishlist`);
      setWishlist(data.wishlist);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Explore Events</h1>

      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <FaSearch className="absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search events by title, venue..."
            className="input-field pl-10"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
        <select
          className="input-field md:w-56"
          value={category}
          onChange={(e) => {
            setPage(1);
            setCategory(e.target.value);
          }}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : events.length === 0 ? (
        <p className="text-gray-500 text-center py-10">No events found matching your criteria.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                isWishlisted={wishlist.includes(event._id)}
                onToggleWishlist={user ? handleToggleWishlist : null}
              />
            ))}
          </div>

          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium ${
                    p === page ? "bg-primary-600 text-white" : "bg-white border text-gray-600"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Events;

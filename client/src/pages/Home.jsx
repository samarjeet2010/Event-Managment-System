import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaCalendarCheck, FaQrcode, FaCertificate, FaChartBar } from "react-icons/fa";
import api from "../services/api";
import EventCard from "../components/EventCard";
import Loader from "../components/Loader";

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUpcoming = async () => {
      try {
        const { data } = await api.get("/events?upcoming=true&limit=3");
        setEvents(data.events);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUpcoming();
  }, []);

  const features = [
    { icon: <FaCalendarCheck />, title: "Easy Registration", desc: "Register for events in a single click." },
    { icon: <FaQrcode />, title: "QR Tickets", desc: "Get a scannable QR ticket instantly via email." },
    { icon: <FaCertificate />, title: "Certificates", desc: "Download participation certificates automatically." },
    { icon: <FaChartBar />, title: "Live Analytics", desc: "Organizers get real-time registration insights." },
  ];

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-600 to-primary-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-24 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Discover & Manage Events Effortlessly
          </h1>
          <p className="text-primary-100 max-w-2xl mx-auto mb-8 text-lg">
            Register, get your QR ticket, attend, and download your certificate — all in one platform.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/events" className="bg-white text-primary-700 font-semibold px-6 py-3 rounded-lg hover:bg-primary-50">
              Browse Events
            </Link>
            <Link to="/register" className="border border-white px-6 py-3 rounded-lg font-semibold hover:bg-white/10">
              Get Started
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card p-6 text-center">
              <div className="text-primary-600 text-3xl mb-3 flex justify-center">{f.icon}</div>
              <h3 className="font-semibold text-gray-800">{f.title}</h3>
              <p className="text-sm text-gray-500 mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Upcoming Events</h2>
          <Link to="/events" className="text-primary-600 font-medium hover:underline">
            View All →
          </Link>
        </div>

        {loading ? (
          <Loader />
        ) : events.length === 0 ? (
          <p className="text-gray-500">No upcoming events right now. Check back soon!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;

import { useEffect, useState } from "react";
import {
  FaCalendarAlt,
  FaUserFriends,
  FaCheckCircle,
  FaUsers,
  FaTrophy,
  FaFire,
} from "react-icons/fa";
import api from "../../services/api";
import Loader from "../../components/Loader";

const StatCard = ({ icon, label, value, color }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl text-white ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get("/events/analytics/summary");
        setData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard icon={<FaCalendarAlt />} label="Total Events" value={data.totalEvents} color="bg-primary-500" />
        <StatCard icon={<FaCalendarAlt />} label="Upcoming Events" value={data.upcomingEvents} color="bg-indigo-500" />
        <StatCard icon={<FaUserFriends />} label="Registrations" value={data.totalRegistrations} color="bg-amber-500" />
        <StatCard icon={<FaCheckCircle />} label="Attendance" value={data.totalAttendance} color="bg-green-500" />
        <StatCard icon={<FaUsers />} label="Total Users" value={data.totalUsers} color="bg-rose-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
            <FaTrophy className="text-amber-500" /> Top Participants Leaderboard
          </h2>
          {data.leaderboard.length === 0 ? (
            <p className="text-sm text-gray-500">No attendance data yet.</p>
          ) : (
            <div className="space-y-2">
              {data.leaderboard.map((entry, idx) => (
                <div key={entry.userId} className="flex items-center justify-between border-b last:border-0 py-2">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary-50 text-primary-700 text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{entry.name}</p>
                      <p className="text-xs text-gray-500">{entry.email}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-primary-600">{entry.eventsAttended} events</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 flex items-center gap-2 mb-4">
            <FaFire className="text-red-500" /> Most Popular Events
          </h2>
          {data.popularEvents.length === 0 ? (
            <p className="text-sm text-gray-500">No registrations yet.</p>
          ) : (
            <div className="space-y-2">
              {data.popularEvents.map((ev) => (
                <div key={ev.eventId} className="flex items-center justify-between border-b last:border-0 py-2">
                  <p className="text-sm font-medium text-gray-800">{ev.title}</p>
                  <span className="text-sm font-semibold text-primary-600">{ev.registrations} regs</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

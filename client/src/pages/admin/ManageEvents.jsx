import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FaEdit, FaTrash, FaUsers, FaFileDownload, FaCertificate } from "react-icons/fa";
import api, { SERVER_URL } from "../../services/api";
import Loader from "../../components/Loader";

const ManageEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      const { data } = await api.get("/events?limit=100");
      setEvents(data.events);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event? This will remove all registrations too.")) return;
    try {
      await api.delete(`/events/${id}`);
      toast.success("Event deleted");
      setEvents(events.filter((e) => e._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  const handleDownloadReport = async (id, title) => {
    try {
      const response = await api.get(`/reports/event/${id}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `report-${title}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error("Could not generate report");
    }
  };

  const handleBulkCertificates = async (id) => {
    try {
      const { data } = await api.post(`/certificates/generate/${id}`);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not generate certificates");
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Events</h1>
        <Link to="/admin/events/create" className="btn-primary">
          + Create Event
        </Link>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="p-3">Event</th>
              <th className="p-3">Date</th>
              <th className="p-3">Seats</th>
              <th className="p-3">Category</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event._id} className="border-t">
                <td className="p-3 flex items-center gap-3">
                  {event.image && (
                    <img
                      src={`${SERVER_URL}${event.image}`}
                      alt=""
                      className="w-12 h-10 object-cover rounded-md"
                    />
                  )}
                  <span className="font-medium text-gray-800">{event.title}</span>
                </td>
                <td className="p-3 text-gray-600">{new Date(event.date).toLocaleDateString("en-IN")}</td>
                <td className="p-3 text-gray-600">
                  {event.seatsAvailable}/{event.seats}
                </td>
                <td className="p-3 text-gray-600">{event.category}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-2 flex-wrap">
                    <Link
                      to={`/admin/participants/${event._id}`}
                      title="View Participants"
                      className="p-2 rounded-lg bg-primary-50 text-primary-600 hover:bg-primary-100"
                    >
                      <FaUsers />
                    </Link>
                    <Link
                      to={`/admin/events/edit/${event._id}`}
                      title="Edit"
                      className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100"
                    >
                      <FaEdit />
                    </Link>
                    <button
                      onClick={() => handleDownloadReport(event._id, event.title)}
                      title="Download Report"
                      className="p-2 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100"
                    >
                      <FaFileDownload />
                    </button>
                    <button
                      onClick={() => handleBulkCertificates(event._id)}
                      title="Generate Certificates"
                      className="p-2 rounded-lg bg-green-50 text-green-600 hover:bg-green-100"
                    >
                      <FaCertificate />
                    </button>
                    <button
                      onClick={() => handleDelete(event._id)}
                      title="Delete"
                      className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {events.length === 0 && <p className="text-center text-gray-500 py-8">No events created yet.</p>}
      </div>
    </div>
  );
};

export default ManageEvents;

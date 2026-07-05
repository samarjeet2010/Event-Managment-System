import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";
import Loader from "../../components/Loader";

const Participants = () => {
  const { eventId } = useParams();
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const { data } = await api.get(`/registrations/participants/${eventId}`);
        setParticipants(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchParticipants();
  }, [eventId]);

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Participants</h1>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 text-left">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phone</th>
              <th className="p-3">Attended</th>
              <th className="p-3">Certificate</th>
            </tr>
          </thead>
          <tbody>
            {participants.map((p) => (
              <tr key={p._id} className="border-t">
                <td className="p-3 font-medium text-gray-800">{p.userId?.name}</td>
                <td className="p-3 text-gray-600">{p.userId?.email}</td>
                <td className="p-3 text-gray-600">{p.userId?.phone || "-"}</td>
                <td className="p-3">
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      p.attended ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {p.attended ? "Yes" : "No"}
                  </span>
                </td>
                <td className="p-3">
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      p.certificateGenerated ? "bg-primary-100 text-primary-700" : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {p.certificateGenerated ? "Generated" : "Pending"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {participants.length === 0 && (
          <p className="text-center text-gray-500 py-8">No registrations for this event yet.</p>
        )}
      </div>
    </div>
  );
};

export default Participants;

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FaDownload, FaCertificate } from "react-icons/fa";
import api, { SERVER_URL } from "../services/api";
import Loader from "../components/Loader";
import toast from "react-hot-toast";

const Certificate = () => {
  const { id } = useParams();
  const [certificateUrl, setCertificateUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCertificate = async () => {
      try {
        const { data } = await api.get(`/certificates/${id}`);
        setCertificateUrl(data.certificateUrl);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load certificate");
      } finally {
        setLoading(false);
      }
    };
    fetchCertificate();
  }, [id]);

  if (loading) return <Loader />;

  return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <div className="card p-10">
        <FaCertificate className="text-primary-500 text-5xl mx-auto mb-4" />
        <h1 className="text-xl font-bold text-gray-800 mb-2">Your Certificate</h1>

        {error ? (
          <>
            <p className="text-gray-500">{error}</p>
            <Link to="/my-registrations" className="btn-outline mt-6 inline-block">
              Back to My Registrations
            </Link>
          </>
        ) : (
          <>
            <p className="text-gray-500 mb-6">Your certificate of participation is ready to download.</p>
            <a
              href={`${SERVER_URL}${certificateUrl}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary inline-flex items-center gap-2"
              onClick={() => toast.success("Opening certificate...")}
            >
              <FaDownload /> Download Certificate
            </a>
          </>
        )}
      </div>
    </div>
  );
};

export default Certificate;

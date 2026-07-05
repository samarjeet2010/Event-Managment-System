import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api, { SERVER_URL } from "../../services/api";
import Loader from "../../components/Loader";

const categories = ["Technology", "Business", "Music", "Sports", "Education", "Arts", "Other"];

const CreateEvent = () => {
  const { id } = useParams(); // if present -> edit mode
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    venue: "",
    date: "",
    time: "",
    seats: "",
    category: "Technology",
    price: 0,
  });
  const [imageFile, setImageFile] = useState(null);
  const [existingImage, setExistingImage] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/events/${id}`);
        setForm({
          title: data.title,
          description: data.description,
          venue: data.venue,
          date: data.date.slice(0, 10),
          time: data.time,
          seats: data.seats,
          category: data.category,
          price: data.price,
        });
        setExistingImage(data.image);
      } catch (err) {
        toast.error("Could not load event");
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => fd.append(key, value));
    if (imageFile) fd.append("image", imageFile);

    try {
      if (isEdit) {
        await api.put(`/events/${id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Event updated successfully");
      } else {
        await api.post("/events", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        toast.success("Event created successfully");
      }
      navigate("/admin/events");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{isEdit ? "Edit Event" : "Create New Event"}</h1>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4 max-w-2xl">
        <div>
          <label className="text-sm font-medium text-gray-700">Title</label>
          <input
            type="text"
            required
            className="input-field mt-1"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">Description</label>
          <textarea
            required
            rows={4}
            className="input-field mt-1"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Venue</label>
            <input
              type="text"
              required
              className="input-field mt-1"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Category</label>
            <select
              className="input-field mt-1"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700">Date</label>
            <input
              type="date"
              required
              className="input-field mt-1"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Time</label>
            <input
              type="time"
              required
              className="input-field mt-1"
              value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Total Seats</label>
            <input
              type="number"
              min={1}
              required
              className="input-field mt-1"
              value={form.seats}
              onChange={(e) => setForm({ ...form, seats: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">Price (₹, 0 for free)</label>
          <input
            type="number"
            min={0}
            className="input-field mt-1"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700">Event Image</label>
          {existingImage && !imageFile && (
            <img
              src={`${SERVER_URL}${existingImage}`}
              alt="Current"
              className="w-32 h-20 object-cover rounded-lg my-2"
            />
          )}
          <input
            type="file"
            accept="image/*"
            className="input-field mt-1"
            onChange={(e) => setImageFile(e.target.files[0])}
          />
        </div>

        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? "Saving..." : isEdit ? "Update Event" : "Create Event"}
        </button>
      </form>
    </div>
  );
};

export default CreateEvent;

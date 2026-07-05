import { NavLink, Outlet } from "react-router-dom";
import {
  FaTachometerAlt,
  FaPlusCircle,
  FaListAlt,
  FaUsers,
  FaCheckCircle,
  FaCertificate,
} from "react-icons/fa";

const links = [
  { to: "/admin/dashboard", label: "Dashboard", icon: <FaTachometerAlt /> },
  { to: "/admin/events/create", label: "Create Event", icon: <FaPlusCircle /> },
  { to: "/admin/events", label: "Manage Events", icon: <FaListAlt /> },
  { to: "/admin/attendance", label: "Attendance (Scan QR)", icon: <FaCheckCircle /> },
];

const AdminLayout = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row gap-6">
      <aside className="md:w-64 shrink-0">
        <div className="card p-3 sticky top-20">
          <nav className="flex md:flex-col gap-1 overflow-x-auto">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                    isActive
                      ? "bg-primary-600 text-white"
                      : "text-gray-600 hover:bg-primary-50"
                  }`
                }
              >
                {link.icon} {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;

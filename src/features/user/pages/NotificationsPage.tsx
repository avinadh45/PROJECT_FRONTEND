import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../../shared/hook/useNotifications";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
const navLinks = [
  { label: "Home", href: "/dashboard" },
  { label: "Add Vehicle", href: "/add-vehicle" },
  { label: "My Vehicle", href: "/my-vehicle" },
  { label: "Repair", href: "/booking" },
  { label: "History", href: "/my-bookings" },
];

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { user,logoutuser } = useAuth()
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications(true);

  return (
    <div className="min-h-screen" style={{ background: "#060a14" }}>
      <Navbar
  links={navLinks}
  userInitials={user?.name?.slice(0, 2).toUpperCase() ?? "?"}
  userName={user?.name ?? ""}
  userEmail={user?.email ?? ""}
  onLogout={logoutuser}
  notifications={notifications}
  unreadCount={unreadCount}
  onMarkAsRead={markAsRead}
  onMarkAllAsRead={markAllAsRead}
  onBellClick={() => navigate("/notifications")}
/>
      <div className="max-w-2xl mx-auto pt-24 px-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)}>...</button>
            <h1 className="font-syne font-bold text-white text-xl">Notifications</h1>
          </div>
          {unreadCount > 0 && (
            <button onClick={() => markAllAsRead()} className="text-blue-400 text-sm">
              Clear All
            </button>
          )}
        </div>
        {notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => { if (!n.isRead) markAsRead(n.id); }}
            className="flex items-center gap-4 p-4 rounded-2xl border border-white/10 bg-white/[0.03] mb-3 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-xl bg-green-500/15 flex items-center justify-center">✓</div>
            <div className="flex-1">
              <p className="text-white font-medium text-sm">{n.title}</p>
              <p className="text-white/50 text-xs">{n.message}</p>
            </div>
            {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-500" />}
          </div>
        ))}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import "./App.css";

const API_URL =
  "https://api.freeapi.app/api/v1/public/randomusers?page=1&limit=12";

function formatLocation(location) {
  if (!location) return "Unknown";
  const parts = [location.city, location.state, location.country].filter(
    Boolean,
  );
  return parts.join(", ");
}

function formatStreet(location) {
  if (!location?.street) return "Unknown";
  const { number, name } = location.street;
  return [number, name].filter(Boolean).join(" ");
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function UserCard({ user }) {
  const fullName =
    `${user?.name?.title || ""} ${user?.name?.first || ""} ${user?.name?.last || ""}`.trim();

  return (
    <article className="card">
      <div className="card-header">
        <img
          className="avatar"
          src={user?.picture?.large}
          alt={fullName || "User avatar"}
          loading="lazy"
        />
        <div>
          <div className="name-row">
            <h3 className="card-title">{fullName || "Unknown User"}</h3>
            <span className="chip">{user?.nat || "NA"}</span>
          </div>
          <p className="card-subtitle">{user?.email || "No email available"}</p>
          <p className="card-location">{formatLocation(user?.location)}</p>
        </div>
      </div>

      <div className="card-body">
        <div className="card-section">
          <span className="section-label">Address</span>
          <p className="section-value">{formatStreet(user?.location)}</p>
        </div>
        <div className="card-section">
          <span className="section-label">Phone</span>
          <p className="section-value">{user?.phone || "Not available"}</p>
        </div>
      </div>

      <div className="card-footer">
        <Stat label="Age" value={user?.dob?.age ?? "NA"} />
        <Stat label="Username" value={user?.login?.username || "NA"} />
        <Stat
          label="Registered"
          value={user?.registered?.age ? `${user.registered.age}y` : "NA"}
        />
      </div>
    </article>
  );
}

export default function App() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`Request failed with ${response.status}`);
      }
      const payload = await response.json();
      setUsers(payload?.data?.data || []);
    } catch (err) {
      setError(err?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const pickRandomUser = () => {
    if (!users.length) return;
    const index = Math.floor(Math.random() * users.length);
    setSelectedUser(users[index]);
  };

  return (
    <div className="app">
      <div className="container">
        <header className="hero">
          <h1 className="title">Random User Directory</h1>
          <p className="subtitle">
            A clean snapshot of people profiles with contact details and
            location context, updated from the FreeAPI random users endpoint.
          </p>
          <div className="toolbar">
            <button
              className="button"
              type="button"
              onClick={pickRandomUser}
              disabled={loading || users.length === 0}
            >
              Random user
            </button>
          </div>
        </header>

        {loading && <div className="status">Fetching fresh profiles...</div>}
        {!loading && error && <div className="status error">{error}</div>}
        {!loading && !error && users.length === 0 && (
          <div className="status">No users available right now.</div>
        )}

        {!loading && !error && users.length > 0 && (
          <>
            {selectedUser && (
              <section className="feature">
                <h2 className="feature-title">Random pick</h2>
                <UserCard user={selectedUser} />
              </section>
            )}
            <section className="grid">
              {users.map((user) => (
                <UserCard key={user.id || user.login?.uuid} user={user} />
              ))}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import "./Announcements.css";

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:5000/api/announcements")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch announcements");
        }
        return res.json();
      })
      .then((data) => {
        setAnnouncements(data);
        setLoading(false);
      })
      .catch(() => {
        // fallback (optional – remove in production)
        setAnnouncements([
          {
            id: 1,
            title: "Village Meeting",
            description:
              "A general village meeting will be held this Sunday at the Panchayat office.",
            date: "2026-08-12",
            category: "General",
          },
        ]);
        setLoading(false);
        // setError("Showing cached announcements");
      });
  }, []);

  return (
    <div className="announcements-page">
      <div className="announcements-bg" />

      <div className="announcements-content">
        <h1>Village Announcements</h1>
        <p className="subtitle">
          Stay updated with the latest notices and public information
        </p>

        {/* LOADING */}
        {loading && <p className="info-text">Loading announcements...</p>}

        {/* ERROR */}
        {!loading && error && (
          <p className="info-text warning">{error}</p>
        )}

        {/* EMPTY STATE */}
        {!loading && announcements.length === 0 && (
          <p className="info-text">No announcements available</p>
        )}

        {/* ANNOUNCEMENTS */}
        <div className="announcement-list">
          {announcements.map((item) => (
            <div key={item.id} className="announcement-card">
              <div className="card-header">
                <span className="category">{item.category}</span>
                <span className="date">
                  {new Date(item.date).toLocaleDateString()}
                </span>
              </div>

              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

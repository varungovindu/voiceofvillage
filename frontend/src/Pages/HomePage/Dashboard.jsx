import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import heroImg from "../../assets/dashboard-hero.png";

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({ totalFunds: 0, totalExpenses: 0, totalDonations: 0 });
  const [myBookings, setMyBookings] = useState([]);
  const [showMenu, setShowMenu] = useState(false);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard/summary")
      .then((res) => res.json())
      .then((data) => setStats(data))
      .catch(() => setStats({ totalFunds: 500000, totalExpenses: 200000, totalDonations: 50000 }));

    if (user.id) {
      fetch(`http://localhost:5000/api/pds/bookings?userId=${user.id}`)
        .then((res) => res.json())
        .then((data) => setMyBookings(data))
        .catch(() => {});
    }
  }, [user.id]);

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <h2 className="brand">Village Funds</h2>
        <nav className="sidebar-nav-main">
          <a className="active" onClick={() => navigate("/dashboard")}>🏠 Dashboard</a>
          <a onClick={() => navigate("/pds-system")}>🌾 PDS System</a>
          <a onClick={() => navigate("/water-request")}>💧 Water Request</a>
          <a onClick={() => navigate("/electricity-request")}>⚡ Electricity Request</a>
          <a onClick={() => navigate("/house-request")}>🏡 House Request</a>
          <a onClick={() => navigate("/issues")}>⚠️ Issues</a>
          <a onClick={() => navigate("/donations")}>❤️ Donations</a>
          <a onClick={() => navigate("/reports")}>📊 Reports</a>
        </nav>

        {/* Bottom separator + secondary links */}
        <div className="sidebar-divider" />
        <nav className="sidebar-nav-secondary">
          <a onClick={() => navigate("/dashboard")}>Home</a>
          <a onClick={() => navigate("/about")}>About</a>
          <a onClick={() => navigate("/contact")}>Contact</a>
        </nav>
      </aside>

      {/* MAIN */}
      <main className="main-content">
        {/* TOPBAR — no nav links here anymore */}
        <header className="topbar">
          <h3>Village Funds & Transparency</h3>
          <div className="user-account" onClick={() => setShowMenu(!showMenu)}>
            <div className="avatar">{user.name?.charAt(0) || "G"}</div>
            <span className="username">{user.name || "Guest"}</span>
            {showMenu && (
              <div className="account-menu">
                <div onClick={() => navigate("/profile")}>👤 My Profile</div>
                <div onClick={() => { localStorage.clear(); navigate("/login"); }}>🚪 Logout</div>
              </div>
            )}
          </div>
        </header>

        {/* HERO */}
        <section className="hero">
          <div className="hero-text">
            <h1>Empowering Villages <br /> through Transparency</h1>
            <p>Track funds, request essential services, raise issues, and support villages through donations.</p>
          </div>
          <img src={heroImg} alt="Village Illustration" className="hero-img" />
        </section>

        {/* STATS */}
        <section className="stats">
          <div className="stat-card">
            <span>Total Funds</span>
            <h2>₹ {stats.totalFunds.toLocaleString()}</h2>
          </div>
          <div className="stat-card">
            <span>Total Expenses</span>
            <h2>₹ {stats.totalExpenses.toLocaleString()}</h2>
          </div>
          <div className="stat-card">
            <span>Total Donations</span>
            <h2>₹ {stats.totalDonations.toLocaleString()}</h2>
          </div>
        </section>

        {/* PDS BOOKINGS */}
        <section className="dashboard-bookings">
          <h3>My PDS Bookings</h3>
          {myBookings.length === 0 ? (
            <p className="no-bookings-msg">You have no upcoming PDS bookings.</p>
          ) : (
            <div className="bookings-scroll-row">
              {myBookings.map((b) => (
                <div key={b.id} className="dash-booking-card">
                  <div className="dash-booking-top">
                    <span className="b-item">{b.item} ({b.quantity})</span>
                    <span className={`b-status ${b.status.toLowerCase()}`}>{b.status}</span>
                  </div>
                  <div className="dash-booking-info">
                    <p><strong>Date:</strong> {new Date(b.date).toLocaleDateString()}</p>
                    <p><strong>Time:</strong> {b.time_slot}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* QUICK LINKS */}
        <section className="quick-links">
          <h3>Quick Actions</h3>
          <div className="links">
            <div className="link-card" onClick={() => navigate("/announcements")}>📢 Announcements</div>
            <div className="link-card" onClick={() => navigate("/issues")}>⚠️ Raise an Issue</div>
            <div className="link-card" onClick={() => navigate("/donations")}>❤️ Make a Donation</div>
            <div className="link-card" onClick={() => navigate("/pds-system")}>🌾 PDS Details</div>
          </div>
        </section>
      </main>
    </div>
  );
}

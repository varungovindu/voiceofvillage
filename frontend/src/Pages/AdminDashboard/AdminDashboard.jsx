import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

const STATUS_OPTIONS = ["pending", "in-progress", "resolved"];

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [unverifiedUsers, setUnverifiedUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("issues");
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const admin = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    fetchSummary();
    fetchIssues();
    fetchUsers();
    fetchUnverifiedUsers();
  }, []);

  async function apiGet(path) {
    const res = await fetch(`http://localhost:5000/api/admin/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  }

  async function fetchSummary() {
    try {
      const data = await apiGet("summary");
      setSummary(data);
    } catch {}
  }

  async function fetchIssues() {
    try {
      const data = await apiGet("issues");
      setIssues(Array.isArray(data) ? data : []);
    } catch {}
  }

  async function fetchUsers() {
    try {
      const data = await apiGet("users");
      setUsers(Array.isArray(data) ? data : []);
    } catch {}
  }

  async function fetchUnverifiedUsers() {
    try {
      const data = await apiGet("unverified-users");
      setUnverifiedUsers(Array.isArray(data) ? data : []);
    } catch {}
  }

  async function verifyUserAction(userId) {
    setUpdatingId(userId);
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${userId}/verify`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setUnverifiedUsers((prev) => prev.filter((u) => u.id !== userId));
        fetchSummary();
        fetchUsers();
      }
    } finally {
      setUpdatingId(null);
    }
  }

  async function updateStatus(issueId, newStatus) {
    setUpdatingId(issueId);
    try {
      const res = await fetch(`http://localhost:5000/api/admin/issues/${issueId}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setIssues((prev) =>
          prev.map((i) => (i.id === issueId ? { ...i, status: newStatus } : i))
        );
        if (selectedIssue?.id === issueId) {
          setSelectedIssue((prev) => ({ ...prev, status: newStatus }));
        }
      }
    } finally {
      setUpdatingId(null);
    }
  }

  function handleLogout() {
    localStorage.clear();
    navigate("/login");
  }

  const statCards = summary
    ? [
        { label: "Total Users", value: summary.totalUsers, icon: "👥", color: "#4da3ff" },
        { label: "Pending Issues", value: summary.pendingIssues, icon: "📋", color: "#ffc107" },
        { label: "Resolved", value: summary.resolvedIssues, icon: "✅", color: "#52c77e" },
        { label: "Unverified", value: summary.pendingVerifications, icon: "🛡️", color: "#ff7b54" },
      ]
    : [];

  return (
    <div className="admin-layout">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-icon">🏛️</span>
          <div>
            <h2>Admin Panel</h2>
            <p>Village Management</p>
          </div>
        </div>

        <nav className="admin-nav">
          <button
            className={`admin-nav-btn ${activeTab === "issues" ? "active" : ""}`}
            onClick={() => setActiveTab("issues")}
          >
            <span>📋</span> Issues
          </button>
          <button
            className={`admin-nav-btn ${activeTab === "verifications" ? "active" : ""}`}
            onClick={() => setActiveTab("verifications")}
          >
            <span>🛡️</span> Verifications
          </button>
          <button
            className={`admin-nav-btn ${activeTab === "users" ? "active" : ""}`}
            onClick={() => setActiveTab("users")}
          >
            <span>👥</span> Users
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-user-info">
            <div className="admin-avatar">{admin.name?.charAt(0) || "A"}</div>
            <div>
              <p className="admin-name">{admin.name || "Admin"}</p>
              <p className="admin-role">Administrator</p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="admin-main">
        {/* HEADER */}
        <div className="admin-header">
          <div>
            <h1>
              {activeTab === "issues" ? "Issue Management" : activeTab === "users" ? "User Management" : "Pending Verifications"}
            </h1>
            <p>
              {activeTab === "issues"
                ? "View and update the status of all reported issues"
                : activeTab === "users"
                ? "View all registered villagers and their roles"
                : "Verify new user registrations and their uploaded documents"}
            </p>
          </div>
          <button className="refresh-btn" onClick={() => { fetchSummary(); fetchIssues(); fetchUsers(); fetchUnverifiedUsers(); }}>
            ↻ Refresh
          </button>
        </div>

        {/* STAT CARDS */}
        <div className="admin-stats">
          {statCards.map((s) => (
            <div className="stat-card" key={s.label}>
              <div className="stat-icon" style={{ background: `${s.color}22`, color: s.color }}>
                {s.icon}
              </div>
              <div>
                <p className="stat-value">{s.value ?? "—"}</p>
                <p className="stat-label">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* ISSUES TABLE */}
        {activeTab === "issues" && (
          <div className="admin-table-section">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Reported By</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {issues.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "#666", padding: "2rem" }}>
                      No issues found
                    </td>
                  </tr>
                )}
                {issues.map((issue) => (
                  <tr
                    key={issue.id}
                    className={selectedIssue?.id === issue.id ? "selected-row" : ""}
                    onClick={() => setSelectedIssue(issue)}
                  >
                    <td>{issue.id}</td>
                    <td className="title-cell">{issue.title}</td>
                    <td>
                      <span className="category-tag">{issue.category}</span>
                    </td>
                    <td>{issue.submitted_by_name}</td>
                    <td>{new Date(issue.created_at).toLocaleDateString()}</td>
                    <td>
                      <span className={`status-badge ${issue.status?.replace(" ", "-")}`}>
                        {issue.status}
                      </span>
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <select
                        className="status-select"
                        value={issue.status}
                        disabled={updatingId === issue.id}
                        onChange={(e) => updateStatus(issue.id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* ISSUE DETAIL PANEL */}
            {selectedIssue && (
              <div className="issue-detail-panel">
                <div className="panel-header">
                  <h3>{selectedIssue.title}</h3>
                  <button className="close-panel" onClick={() => setSelectedIssue(null)}>×</button>
                </div>
                <div className="panel-row">
                  <span>Category</span><strong>{selectedIssue.category}</strong>
                </div>
                <div className="panel-row">
                  <span>Status</span>
                  <span className={`status-badge ${selectedIssue.status?.replace(" ", "-")}`}>
                    {selectedIssue.status}
                  </span>
                </div>
                <div className="panel-row">
                  <span>Reported by</span><strong>{selectedIssue.submitted_by_name}</strong>
                </div>
                <div className="panel-row">
                  <span>Date</span><strong>{new Date(selectedIssue.created_at).toLocaleDateString()}</strong>
                </div>
                <p className="panel-desc">{selectedIssue.description}</p>
                {selectedIssue.image_url && (
                  <img
                    className="panel-image"
                    src={`http://localhost:5000/uploads/${selectedIssue.image_url}`}
                    alt="Issue"
                    onError={(e) => (e.target.style.display = "none")}
                  />
                )}
                <div style={{ marginTop: "1.5rem" }}>
                  <p style={{ fontSize: "12px", color: "#666", marginBottom: "8px" }}>Update Status:</p>
                  <div className="status-btn-group">
                    {STATUS_OPTIONS.map((s) => (
                      <button
                        key={s}
                        className={`status-action-btn ${s} ${selectedIssue.status === s ? "active" : ""}`}
                        onClick={() => updateStatus(selectedIssue.id, s)}
                        disabled={updatingId === selectedIssue.id}
                      >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VERIFICATIONS TABLE */}
        {activeTab === "verifications" && (
          <div className="admin-table-section">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Document</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {unverifiedUsers.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", color: "#666", padding: "2rem" }}>
                      No pending verifications
                    </td>
                  </tr>
                )}
                {unverifiedUsers.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      {u.document_path ? (
                        <a
                          href={`http://localhost:5000/uploads/${u.document_path}`}
                          target="_blank"
                          rel="noreferrer"
                          className="view-doc-link"
                          onClick={(e) => e.stopPropagation()}
                        >
                          View Document ↗
                        </a>
                      ) : "None"}
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="action-verify-btn"
                        onClick={() => verifyUserAction(u.id)}
                        disabled={updatingId === u.id}
                      >
                        {updatingId === u.id ? "..." : "Verify"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* USERS TABLE */}
        {activeTab === "users" && (
          <div className="admin-table-section">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Verified</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", color: "#666", padding: "2rem" }}>
                      No users found
                    </td>
                  </tr>
                )}
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`role-badge ${u.role}`}>{u.role}</span>
                    </td>
                    <td>
                      <span className={`status-badge ${u.is_verified ? "resolved" : "pending"}`}>
                        {u.is_verified ? "Yes" : "No"}
                      </span>
                    </td>
                    <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

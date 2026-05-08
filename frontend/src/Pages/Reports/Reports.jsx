import { useState, useEffect } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Pie, Bar, Line } from "react-chartjs-2";
import "./Reports.css";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Reports() {
  const [activeTab, setActiveTab] = useState("Issues");
  const [issueCategory, setIssueCategory] = useState("General Issues");
  const [timeframe, setTimeframe] = useState("Monthly");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Common colors for charts
  const colors = {
    primary: "rgba(59, 130, 246, 0.8)", // Blue
    success: "rgba(34, 197, 94, 0.8)", // Green
    warning: "rgba(234, 179, 8, 0.8)", // Yellow
    danger: "rgba(239, 68, 68, 0.8)", // Red
    purple: "rgba(168, 85, 247, 0.8)", // Purple
    teal: "rgba(20, 184, 166, 0.8)", // Teal
  };

  const borderColors = {
    primary: "rgba(59, 130, 246, 1)",
    success: "rgba(34, 197, 94, 1)",
    warning: "rgba(234, 179, 8, 1)",
    danger: "rgba(239, 68, 68, 1)",
    purple: "rgba(168, 85, 247, 1)",
    teal: "rgba(20, 184, 166, 1)",
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { color: "#e2e8f0" } },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.9)",
        titleColor: "#f8fafc",
        bodyColor: "#cbd5e1",
        borderColor: "rgba(255,255,255,0.1)",
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
      },
    },
    scales: {
      y: {
        grid: { color: "rgba(255, 255, 255, 0.05)" },
        ticks: { color: "#94a3b8" },
      },
      x: {
        grid: { display: false },
        ticks: { color: "#94a3b8" },
      },
    },
    animation: {
      duration: 1000,
      easing: "easeOutQuart",
    },
  };

  const pieOptions = {
    ...chartOptions,
    scales: {}, // Remove x/y axes for pie
    plugins: {
      ...chartOptions.plugins,
      legend: { position: "right", labels: { color: "#e2e8f0" } },
    },
  };

  const fetchReportData = async () => {
    setLoading(true);
    try {
      let endpoint = "";
      if (activeTab === "Issues") {
        if (issueCategory === "General Issues") endpoint = "/api/reports/issues";
        else if (issueCategory === "Water") endpoint = "/api/reports/water";
        else if (issueCategory === "Electricity") endpoint = "/api/reports/electricity";
        else if (issueCategory === "House") endpoint = "/api/reports/house";
        else endpoint = `/api/reports/issues?category=${issueCategory}`;
      } else if (activeTab === "Donations") {
        endpoint = "/api/reports/donations";
      } else if (activeTab === "PDS") {
        endpoint = "/api/reports/pds";
      }

      if (!endpoint) return;
      
      const res = await fetch(`http://localhost:5000${endpoint}`);
      if (res.ok) {
        const result = await res.json();
        setData(result);
      } else {
        console.error("Failed to fetch data");
        setData(null);
      }
    } catch (err) {
      console.error(err);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [activeTab, issueCategory]);

  const getTrendData = () => {
    if (!data) return [];
    if (timeframe === "Weekly") return data.weeklyTrends || [];
    if (timeframe === "Monthly") return data.monthlyTrends || [];
    if (timeframe === "Yearly") return data.yearlyTrends || [];
    return [];
  };

  const getTrendLabels = (trendData) => {
    if (timeframe === "Weekly") return trendData.map(s => s.week);
    if (timeframe === "Monthly") return trendData.map(s => s.month);
    if (timeframe === "Yearly") return trendData.map(s => s.year);
    return [];
  };

  const renderCharts = () => {
    if (loading || !data) {
      return (
        <div className="reports-loading">
          <div className="spinner"></div>
          <p>Analyzing Village Data...</p>
        </div>
      );
    }

    const trendDataRows = getTrendData();
    const trendLabels = getTrendLabels(trendDataRows);

    if (activeTab === "Issues") {
      const isGeneral = issueCategory === "General Issues" || issueCategory === "Road" || issueCategory === "Drainage" || issueCategory === "Temple";
      const statusCounts = data.statusCounts || [];
      
      const pieData = {
        labels: statusCounts.map((s) => s.status.toUpperCase()),
        datasets: [
          {
            data: statusCounts.map((s) => s.count),
            backgroundColor: [colors.success, colors.warning, colors.danger, colors.primary],
            borderColor: [borderColors.success, borderColors.warning, borderColors.danger, borderColors.primary],
            borderWidth: 1,
            hoverOffset: 10,
          },
        ],
      };

      const barSplitData = isGeneral ? (data.categorySplit || []) : (data.typeSplit || []);
      const splitLabelField = isGeneral ? 'category' : (issueCategory === 'House' ? 'construction_type' : 'problem_type');

      const barData = {
        labels: barSplitData.map(s => s[splitLabelField]),
        datasets: [
          {
            label: "Breakdown by Category",
            data: barSplitData.map((s) => s.count),
            backgroundColor: colors.primary,
            borderRadius: 6,
          },
        ],
      };

      const lineData = {
        labels: trendLabels,
        datasets: [
          {
            label: `${timeframe} Progress of ${issueCategory}`,
            data: trendDataRows.map((s) => s.count),
            borderColor: colors.purple,
            backgroundColor: "rgba(168, 85, 247, 0.2)",
            fill: true,
            tension: 0.4,
            pointBackgroundColor: borderColors.purple,
            borderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
          },
        ],
      };

      return (
        <>
          <div className="reports-summary" style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
            <div className="chart-card glass-panel" style={{ flex: 1, textAlign: 'center', padding: '20px' }}>
              <h3>Total {issueCategory === 'General Issues' ? 'Issues' : issueCategory} {issueCategory === 'General Issues' || isGeneral ? "" : "Requests"}</h3>
              <h2 style={{ fontSize: '2.5rem', margin: '10px 0', color: '#3b82f6' }}>{data.total || 0}</h2>
            </div>
            {isGeneral && (
              <div className="chart-card glass-panel" style={{ flex: 1, textAlign: 'center', padding: '20px' }}>
                <h3>Resolved Percentage</h3>
                <h2 style={{ fontSize: '2.5rem', margin: '10px 0', color: '#22c55e' }}>{data.percentageSolved || 0}%</h2>
              </div>
            )}
          </div>
          <div className="charts-grid">
            <div className="chart-card glass-panel">
              <h3>Status Overview</h3>
              <div className="chart-container">
                {statusCounts.length > 0 ? <Pie data={pieData} options={pieOptions} /> : <p>No status data</p>}
              </div>
            </div>
            <div className="chart-card glass-panel span-2">
              <h3>Category Breakdown</h3>
              <div className="chart-container">
                {barSplitData.length > 0 ? <Bar data={barData} options={{...chartOptions, indexAxis: 'y'}} /> : <p>No category data</p>}
              </div>
            </div>
            <div className="chart-card glass-panel span-full">
              <h3>{timeframe} Trend</h3>
              <div className="chart-container">
                {trendDataRows.length > 0 ? <Line data={lineData} options={chartOptions} /> : <p>No trend data</p>}
              </div>
            </div>
          </div>
        </>
      );
    }

    if (activeTab === "Donations") {
      const lineData = {
        labels: trendLabels,
        datasets: [
          {
            label: `${timeframe} Donation Trends (₹)`,
            data: trendDataRows.map((s) => s.totalAmount),
            borderColor: colors.success,
            backgroundColor: "rgba(34, 197, 94, 0.2)",
            fill: true,
            tension: 0.4,
            pointBackgroundColor: borderColors.success,
            borderWidth: 2,
          },
        ],
      };

      const topDonorsData = data.topDonors || [];
      const barData = {
        labels: topDonorsData.map((s) => s.name),
        datasets: [
          {
            label: "Top 5 Donors (₹)",
            data: topDonorsData.map((s) => s.totalAmount),
            backgroundColor: colors.teal,
            borderRadius: 6,
          },
        ],
      };

      return (
        <>
          <div className="reports-summary" style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
            <div className="chart-card glass-panel" style={{ flex: 1, textAlign: 'center', padding: '20px' }}>
              <h3>Total Funds Collected</h3>
              <h2 style={{ fontSize: '2.5rem', margin: '10px 0', color: '#22c55e' }}>₹{data.totalAmount || 0}</h2>
            </div>
          </div>
          <div className="charts-grid">
            <div className="chart-card glass-panel span-2">
              <h3>{timeframe} Trend</h3>
              <div className="chart-container">
                {trendDataRows.length > 0 ? <Line data={lineData} options={chartOptions} /> : <p>No trend data available.</p>}
              </div>
            </div>
            <div className="chart-card glass-panel">
              <h3>Top Contributors</h3>
              <div className="chart-container">
                {topDonorsData.length > 0 ? <Bar data={barData} options={chartOptions} /> : <p>No donor data available.</p>}
              </div>
            </div>
          </div>
        </>
      );
    }

    if (activeTab === "PDS") {
      const pieData = {
        labels: ["Collected", "Not Collected", "Booked"],
        datasets: [
          {
            data: [data.collectedCount, data.totalBookings - data.collectedCount - data.bookedCount, data.bookedCount],
            backgroundColor: [colors.success, colors.danger, colors.warning],
            hoverOffset: 10,
          },
        ],
      };

      const barData = {
        labels: trendLabels,
        datasets: [
          {
            label: `${timeframe} Collection Bookings`,
            data: trendDataRows.map((s) => s.count),
            backgroundColor: colors.purple,
            borderRadius: 6,
          },
        ],
      };

      return (
        <>
          <div className="reports-summary" style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
            <div className="chart-card glass-panel" style={{ flex: 1, textAlign: 'center', padding: '20px' }}>
              <h3>PDS Members</h3>
              <h2 style={{ fontSize: '2.5rem', margin: '10px 0', color: '#3b82f6' }}>{data.pdsMembers || 0}</h2>
            </div>
            <div className="chart-card glass-panel" style={{ flex: 1, textAlign: 'center', padding: '20px' }}>
              <h3>Total Bookings</h3>
              <h2 style={{ fontSize: '2.5rem', margin: '10px 0', color: '#a855f7' }}>{data.totalUsers || 0}</h2>
            </div>
            <div className="chart-card glass-panel" style={{ flex: 1, textAlign: 'center', padding: '20px' }}>
              <h3>Collection Rate</h3>
              <h2 style={{ fontSize: '2.5rem', margin: '10px 0', color: '#22c55e' }}>{data.collectionRate || 0}%</h2>
            </div>
          </div>
          <div className="charts-grid">
            <div className="chart-card glass-panel">
              <h3>Collection Status</h3>
              <div className="chart-container"><Pie data={pieData} options={pieOptions} /></div>
            </div>
            <div className="chart-card glass-panel span-2">
              <h3>{timeframe} Booking Rate</h3>
              <div className="chart-container">
                {trendDataRows.length > 0 ? <Bar data={barData} options={chartOptions} /> : <p>No trend data available.</p>}
              </div>
            </div>
          </div>
        </>
      );
    }

    return null;
  };

  return (
    <div className="reports-page">
      <div className="reports-bg"></div>
      
      <div className="reports-content container">
        <div className="reports-header glass-panel" style={{ marginBottom: "20px" }}>
          <h1>Village Metrics & Analytics</h1>
          <p>Interactive data visualizations for better village governance</p>
        </div>

        <div className="reports-filters glass-panel" style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', padding: '15px', marginBottom: '20px', justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="reports-tabs" style={{ display: 'flex', gap: '10px' }}>
            {["Issues", "Donations", "PDS"].map((tab) => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                onClick={() => { setActiveTab(tab); setIssueCategory("General Issues"); }}
                style={{
                  padding: '10px 20px',
                  background: activeTab === tab ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                  border: `1px solid ${activeTab === tab ? '#3b82f6' : 'rgba(255,255,255,0.1)'}`,
                  color: activeTab === tab ? '#fff' : '#94a3b8',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  transition: 'all 0.3s'
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          
          <div className="filter-dropdowns" style={{ display: 'flex', gap: '15px' }}>
            {activeTab === "Issues" && (
              <select 
                value={issueCategory} 
                onChange={(e) => setIssueCategory(e.target.value)}
                style={{ cursor: 'pointer', padding: '10px 15px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '8px', outline: 'none', fontWeight: '500' }}
              >
                <option value="General Issues">General Issues</option>
                <option value="Water">Water Requests</option>
                <option value="Electricity">Electricity Requests</option>
                <option value="House">House Requests</option>
                <option value="Road">Road Issues</option>
                <option value="Drainage">Drainage Issues</option>
                <option value="Temple">Temple Issues</option>
              </select>
            )}
            
            <select 
              value={timeframe} 
              onChange={(e) => setTimeframe(e.target.value)}
              style={{ cursor: 'pointer', padding: '10px 15px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', borderRadius: '8px', outline: 'none', fontWeight: '500' }}
            >
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Yearly">Yearly</option>
            </select>
          </div>
        </div>

        <div className="reports-dashboard">
          {renderCharts()}
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PdsSystem.css";

export default function PdsSystem() {
  const [pdsItems, setPdsItems] = useState([]);
  const [showMenu, setShowMenu] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  // New state for dealer editing
  const [editQuantity, setEditQuantity] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editAvailability, setEditAvailability] = useState("Available");
  
  // New state for dealer bookings
  const [dealerBookings, setDealerBookings] = useState([]);

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isDealer = user.role === "pds_dealer";

  useEffect(() => {
    fetchItems();
    if (isDealer) {
      fetchDealerBookings();
    }
  }, [isDealer]);

  const fetchItems = () => {
    fetch("http://localhost:5000/api/pds")
      .then((res) => res.json())
      .then((data) => setPdsItems(data))
      .catch((err) => console.error("Error fetching PDS items:", err));
  };

  const fetchDealerBookings = () => {
    fetch("http://localhost:5000/api/pds/bookings")
      .then((res) => res.json())
      .then((data) => setDealerBookings(data))
      .catch((err) => console.error("Error fetching PDS bookings:", err));
  };

  const bookSlot = (item) => {
    navigate("/pds-slot", {
      state: { selectedItem: item },
    });
  };

  const startEditing = (item) => {
    setEditingItem(item.id);
    setEditQuantity(item.quantity);
    setEditPrice(item.price);
    setEditAvailability(item.availability);
  };

  const saveEdit = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/pds/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quantity: editQuantity,
          price: editPrice,
          availability: editAvailability,
        }),
      });

      if (response.ok) {
        setEditingItem(null);
        fetchItems(); // Refresh items
      } else {
        alert("Failed to update item");
      }
    } catch (err) {
      console.error("Error updating item", err);
    }
  };

  return (
    <div className="pds-page">
      <div className="pds-bg"></div>

      {/* TOPBAR (Different for Dealer vs Villager) */}
      <header className={`pds-topbar ${!isDealer ? 'villager-topbar' : ''}`}>
        <h3>PDS System {isDealer ? "(Dealer View)" : ""}</h3>
        
        {/* If Villager, allow going back to Dashboard */}
        {!isDealer && (
          <button className="back-btn" onClick={() => navigate("/dashboard")}>
            ← Back to Dashboard
          </button>
        )}

        <div className="user-account" onClick={() => setShowMenu(!showMenu)}>
          <div className="avatar">
            {user.name?.charAt(0) || "P"}
          </div>
          <span className="username">
            {user.name || "PDS User"}
          </span>
          {showMenu && (
            <div className="account-menu">
              <div onClick={() => { localStorage.clear(); navigate("/login"); }}>
                Logout
              </div>
            </div>
          )}
        </div>
      </header>

      <div className="pds-content">
        <h1>Public Distribution System</h1>
        <p className="subtitle">
          {isDealer 
            ? "Manage Ration Inventory and View Bookings" 
            : "Select an item and book your ration slot"}
        </p>

        <div className="pds-table-wrapper">
          <table className="pds-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Availability</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {pdsItems.map((item) => (
                <tr key={item.id}>
                  <td>{item.item}</td>
                  
                  {/* Quantity */}
                  <td>
                    {editingItem === item.id ? (
                      <input 
                        type="text" 
                        value={editQuantity} 
                        onChange={(e) => setEditQuantity(e.target.value)} 
                        className="edit-input"
                      />
                    ) : (
                      item.quantity
                    )}
                  </td>

                  {/* Price */}
                  <td>
                    {editingItem === item.id ? (
                      <input 
                        type="text" 
                        value={editPrice} 
                        onChange={(e) => setEditPrice(e.target.value)} 
                        className="edit-input"
                      />
                    ) : (
                      item.price
                    )}
                  </td>

                  {/* Availability */}
                  <td>
                    {editingItem === item.id ? (
                      <select 
                        value={editAvailability} 
                        onChange={(e) => setEditAvailability(e.target.value)}
                        className="edit-select"
                      >
                        <option value="Available">Available</option>
                        <option value="Out of Stock">Out of Stock</option>
                      </select>
                    ) : (
                      <span className={`status ${item.availability === 'Available' ? 'available' : 'unavailable'}`}>
                        {item.availability}
                      </span>
                    )}
                  </td>

                  {/* Action Buttons */}
                  <td>
                    {isDealer ? (
                      editingItem === item.id ? (
                        <div className="action-buttons">
                          <button className="save-btn" onClick={() => saveEdit(item.id)}>Save</button>
                          <button className="cancel-edit-btn" onClick={() => setEditingItem(null)}>Cancel</button>
                        </div>
                      ) : (
                        <button className="edit-btn" onClick={() => startEditing(item)}>
                          ✎ Edit
                        </button>
                      )
                    ) : (
                      <button
                        className="book-btn"
                        onClick={() => bookSlot(item)}
                        disabled={item.availability === 'Out of Stock'}
                      >
                        {item.availability === 'Out of Stock' ? 'Unavailable' : 'Book Slot'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* DEALER VIEW: RECENT BOOKINGS */}
        {isDealer && (
          <div className="dealer-bookings-section">
            <h2>Recent Villager Bookings</h2>
            <div className="pds-table-wrapper">
              <table className="pds-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Villager Name</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Date</th>
                    <th>Time Slot</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dealerBookings.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{textAlign: 'center', padding: '20px'}}>No bookings found.</td>
                    </tr>
                  ) : (
                    dealerBookings.map((b) => (
                      <tr key={b.id}>
                        <td>{b.id}</td>
                        <td>{b.user_name}</td>
                        <td>{b.item}</td>
                        <td>{b.quantity}</td>
                        <td>{new Date(b.date).toLocaleDateString()}</td>
                        <td>{b.time_slot}</td>
                        <td>
                          <span className={`status ${b.status.toLowerCase()}`}>
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

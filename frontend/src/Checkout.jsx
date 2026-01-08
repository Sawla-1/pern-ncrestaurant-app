import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api.js";

export default function Checkout() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadCart = async () => {
      try {
        const res = await fetch(`${API_URL}/cart`);
        const data = await res.json();
        setCartItems(data);
      } catch (err) {
        console.error("Fetch cart error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, []);

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.subtotal || 0),
    0
  );
  const itemCount = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const handlePlaceOrder = async () => {
    try {
      const res = await fetch(`${API_URL}/orders/place`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const message = err?.message || "Failed to place order";
        alert(message);
        return;
      }

      const data = await res.json();
      // Clear local cart state after successful order
      setCartItems([]);
      alert("Order placed successfully!");
      navigate("/");
      console.log("Order response:", data);
    } catch (err) {
      console.error("Place order error:", err);
      alert("Failed to place order. Please try again.");
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "24px", maxWidth: "1000px", margin: "auto" }}>
        Loading checkout...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "24px",
        maxWidth: "1000px",
        margin: "auto",
        background: "#f7f7f7",
        minHeight: "100vh",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h1 style={{ margin: 0 }}>Checkout</h1>
      </div>

      {cartItems.length === 0 ? (
        <div
          style={{
            padding: "40px",
            textAlign: "center",
            background: "white",
            borderRadius: "12px",
            border: "1px solid #eee",
          }}
        >
          <p style={{ marginBottom: "16px" }}>Your cart is empty.</p>
          <button
            onClick={() => navigate("/")}
            style={{
              background: "#111",
              color: "white",
              border: "none",
              padding: "10px 16px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Browse products
          </button>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr",
            gap: "16px",
            alignItems: "start",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            {cartItems.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "100px 1fr 100px",
                  gap: "12px",
                  background: "white",
                  border: "1px solid #eee",
                  borderRadius: "12px",
                  padding: "12px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                  alignItems: "center",
                }}
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "10px",
                  }}
                />
                <div>
                  <h3 style={{ margin: "0 0 6px 0" }}>{item.name}</h3>
                  <p style={{ margin: 0, color: "#555" }}>
                    {item.quantity} x {item.price_each} THB
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "14px", color: "#777" }}>
                    Subtotal
                  </div>
                  <strong>{item.subtotal} THB</strong>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              background: "white",
              border: "1px solid #eee",
              borderRadius: "12px",
              padding: "16px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
              position: "sticky",
              top: "20px",
            }}
          >
            <h2 style={{ marginTop: 0 }}>Order Summary</h2>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "8px",
                color: "#555",
              }}
            >
              <span>Items ({itemCount})</span>
              <span>{total} THB</span>
            </div>
            <div
              style={{
                borderTop: "1px solid #eee",
                paddingTop: "12px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <strong>Total</strong>
              <strong>{total} THB</strong>
            </div>
            <button
              onClick={handlePlaceOrder}
              style={{
                width: "100%",
                marginTop: "16px",
                background: "#111",
                color: "white",
                border: "none",
                padding: "12px 16px",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "15px",
              }}
            >
              Place Order
            </button>
            <button
              onClick={() => navigate("/cart")}
              style={{
                width: "100%",
                marginTop: "10px",
                background: "transparent",
                border: "1px solid #111",
                padding: "10px 16px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Back to Cart
            </button>
            <p style={{ marginTop: "12px", color: "#777", fontSize: "14px" }}>
              Orders will be placed using the backend route and cart will clear.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

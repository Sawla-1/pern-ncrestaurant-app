import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api";
export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();
  useEffect(() => {
    fetch(`${API_URL}/cart`)
      .then((res) => res.json())
      .then((data) => setCartItems(data))
      .catch((err) => console.error("Fetch error:", err));
  }, []);

  const total = cartItems.reduce(
    (sum, item) => sum + Number(item.subtotal || 0),
    0
  );

  const removeFromCart = async (productId) => {
    try {
      const res = await fetch(`${API_URL}/cart/remove`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error("Remove failed:", errText);
        return;
      }

      // Optimistically update UI
      setCartItems((prev) =>
        prev.filter((item) => item.product_id !== productId)
      );
    } catch (error) {
      console.error("Remove error:", error);
    }
  };

  return (
    <div
      style={{
        padding: "24px",
        maxWidth: "960px",
        margin: "auto",
        background: "#fafafa",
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
        <h1 style={{ margin: 0 }}>Your Cart</h1>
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
        <>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px",
            }}
          >
            {cartItems.map((item) => (
              <div
                key={item.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "100px 1fr 90px 90px 80px",
                  gap: "12px",
                  alignItems: "center",
                  background: "white",
                  border: "1px solid #eee",
                  borderRadius: "12px",
                  padding: "12px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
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
                    {item.quantity} item{item.quantity > 1 ? "s" : ""}
                  </p>
                </div>
                <div style={{ textAlign: "right", color: "#333" }}>
                  <div style={{ fontSize: "14px", color: "#777" }}>Price</div>
                  <strong>{item.price_each} THB</strong>
                </div>
                <div style={{ textAlign: "right", color: "#333" }}>
                  <div style={{ fontSize: "14px", color: "#777" }}>
                    Subtotal
                  </div>
                  <strong>{item.subtotal} THB</strong>
                </div>
                <button
                  onClick={() => removeFromCart(item.product_id)}
                  style={{
                    background: "#f44336",
                    color: "white",
                    border: "none",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              background: "white",
              border: "1px solid #eee",
              borderRadius: "12px",
              padding: "16px",
              boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
            }}
          >
            <div>
              <div style={{ fontSize: "14px", color: "#777" }}>Total</div>
              <h2 style={{ margin: 0 }}>{total} THB</h2>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => navigate("/")}
                style={{
                  background: "transparent",
                  border: "1px solid #111",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Continue Shopping
              </button>
              <button
                onClick={() => navigate("/checkout")}
                style={{
                  background: "#111",
                  color: "white",
                  border: "none",
                  padding: "10px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Go to Checkout
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api.js";

export default function Order() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const res = await fetch(`${API_URL}/orders`);
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err?.message || "Failed to fetch orders");
        }
        const data = await res.json();
        setOrders(data);
      } catch (err) {
        console.error("Fetch orders error:", err);
        setError(err.message || "Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const renderTotal = (order) => {
    const knownTotal =
      order.total_amount ?? order.total_price ?? order.total ?? null;
    if (knownTotal !== null && knownTotal !== undefined) {
      return knownTotal;
    }
    if (order.items?.length) {
      return order.items.reduce(
        (sum, item) => sum + Number(item.subtotal || 0),
        0
      );
    }
    return 0;
  };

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
        <div>
          <h1 style={{ margin: "0 0 6px 0" }}>Your Orders</h1>
          <p style={{ margin: 0, color: "#666" }}>
            Review your recent purchases.
          </p>
        </div>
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
          Back to Menu
        </button>
      </div>

      {loading ? (
        <div
          style={{
            background: "white",
            border: "1px solid #eee",
            borderRadius: "12px",
            padding: "16px",
            textAlign: "center",
          }}
        >
          Loading orders...
        </div>
      ) : error ? (
        <div
          style={{
            background: "#fff3f3",
            border: "1px solid #f5c2c2",
            borderRadius: "12px",
            padding: "16px",
            color: "#a33",
          }}
        >
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div
          style={{
            background: "white",
            border: "1px solid #eee",
            borderRadius: "12px",
            padding: "20px",
            textAlign: "center",
          }}
        >
          You have no orders yet.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {orders.map((order) => (
            <div
              key={order.id}
              style={{
                background: "white",
                border: "1px solid #eee",
                borderRadius: "12px",
                padding: "14px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                }}
              >
                <div>
                  <div style={{ fontSize: "14px", color: "#777" }}>
                    Order #{order.id}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: "18px" }}>
                    Total: {renderTotal(order)} THB
                  </div>
                </div>
                <div style={{ fontSize: "13px", color: "#777" }}>
                  {order.items?.length || 0} item
                  {(order.items?.length || 0) !== 1 ? "s" : ""}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                {order.items?.map((item) => (
                  <div
                    key={item.id || `${order.id}-${item.product_id}`}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "80px 1fr 100px 100px",
                      gap: "10px",
                      alignItems: "center",
                      background: "#fafafa",
                      border: "1px solid #f0f0f0",
                      borderRadius: "10px",
                      padding: "10px",
                    }}
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name || "Product"}
                        style={{
                          width: "80px",
                          height: "80px",
                          objectFit: "cover",
                          borderRadius: "8px",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "80px",
                          height: "80px",
                          borderRadius: "8px",
                          background: "#e9e9e9",
                          display: "grid",
                          placeItems: "center",
                          color: "#777",
                          fontSize: "12px",
                        }}
                      >
                        No image
                      </div>
                    )}
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {item.name || "Product"}
                      </div>
                      <div style={{ color: "#666", fontSize: "14px" }}>
                        Qty: {item.quantity}
                      </div>
                    </div>
                    <div style={{ textAlign: "right", color: "#333" }}>
                      <div style={{ fontSize: "13px", color: "#777" }}>
                        Price
                      </div>
                      <strong>{item.price_each} THB</strong>
                    </div>
                    <div style={{ textAlign: "right", color: "#333" }}>
                      <div style={{ fontSize: "13px", color: "#777" }}>
                        Subtotal
                      </div>
                      <strong>{item.subtotal} THB</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

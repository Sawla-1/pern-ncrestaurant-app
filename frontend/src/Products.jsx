import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "./api";
export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => {
        console.error("Fetch error:", err);
        setError("Unable to load products right now.");
      })
      .finally(() => setLoading(false));
  }, []);

  const itemCount = products.length;

  return (
    <div
      style={{
        padding: "24px",
        maxWidth: "1200px",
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
          <h1 style={{ margin: "0 0 6px 0" }}>Our Menu</h1>
          <p style={{ margin: 0, color: "#666" }}>
            Discover our latest picks. {itemCount} item
            {itemCount !== 1 ? "s" : ""} available.
          </p>
        </div>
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
          Loading products...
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
      ) : itemCount === 0 ? (
        <div
          style={{
            background: "white",
            border: "1px solid #eee",
            borderRadius: "12px",
            padding: "20px",
            textAlign: "center",
          }}
        >
          No products available right now.
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "16px",
          }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate(`/product/${product.id}`)}
              style={{
                background: "white",
                borderRadius: "12px",
                overflow: "hidden",
                border: "1px solid #eee",
                boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                transition: "transform 120ms ease, box-shadow 120ms ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "none";
                e.currentTarget.style.boxShadow = "0 2px 6px rgba(0,0,0,0.04)";
              }}
            >
              <img
                src={product.image_url}
                alt={product.name || "Product Image"}
                style={{
                  width: "100%",
                  height: "180px",
                  objectFit: "cover",
                }}
              />
              <div style={{ padding: "12px" }}>
                <h3 style={{ margin: "0 0 6px 0" }}>{product.name}</h3>
                <p
                  style={{
                    margin: "0 0 10px",
                    color: "#555",
                    minHeight: "40px",
                  }}
                >
                  {product.description}
                </p>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <strong>{product.price} THB</strong>
                  <span
                    style={{
                      background: "#f4f4f4",
                      borderRadius: "999px",
                      padding: "6px 10px",
                      fontSize: "12px",
                      color: "#444",
                    }}
                  >
                    View details →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

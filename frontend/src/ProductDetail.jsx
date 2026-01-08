import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const [cartQty, setCartQty] = useState(0);

  const addToCart = async (productId) => {
    try {
      setAdding(true);
      setMessage("");
      const res = await fetch("http://localhost:5000/cart/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
          quantity: 1,
        }),
      });

      if (!res.ok) {
        setMessage("Could not add to cart. Please try again.");
        return;
      }

      setMessage("Added to cart.");
      setCartQty((prev) => prev + 1);
    } catch (err) {
      console.error("Add to cart error:", err);
      setMessage("Could not add to cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  const decrementCart = async (productId) => {
    if (cartQty <= 0) return;
    try {
      setAdding(true);
      setMessage("");
      const res = await fetch("http://localhost:5000/cart/decrement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: productId,
        }),
      });

      if (!res.ok) {
        setMessage("Could not update cart. Please try again.");
        return;
      }

      const data = await res.json();
      const newQty =
        typeof data.quantity === "number"
          ? data.quantity
          : Math.max(cartQty - 1, 0);
      setCartQty(newQty);
      setMessage(data.message || "Cart updated.");
    } catch (err) {
      console.error("Decrement cart error:", err);
      setMessage("Could not update cart. Please try again.");
    } finally {
      setAdding(false);
    }
  };

  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await fetch(`http://localhost:5000/products/${id}`);
        if (!res.ok) {
          setError("Product not found.");
          setLoading(false);
          return;
        }
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.error("Fetch error:", err);
        setError("Unable to load product right now.");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [id]);

  useEffect(() => {
    const loadCartQuantity = async () => {
      try {
        const res = await fetch("http://localhost:5000/cart");
        const data = await res.json();
        const item = data.find(
          (entry) => String(entry.product_id) === String(id)
        );
        setCartQty(item ? Number(item.quantity) || 0 : 0);
      } catch (err) {
        console.error("Fetch cart error:", err);
      }
    };

    loadCartQuantity();
  }, [id]);

  if (loading) {
    return (
      <div
        style={{
          padding: "24px",
          maxWidth: "1100px",
          margin: "auto",
          background: "#f7f7f7",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#666",
        }}
      >
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div
        style={{
          padding: "24px",
          maxWidth: "1100px",
          margin: "auto",
          background: "#f7f7f7",
          minHeight: "100vh",
        }}
      >
        <div
          style={{
            background: "#fff3f3",
            border: "1px solid #f5c2c2",
            borderRadius: "12px",
            padding: "16px",
            color: "#a33",
            boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
          }}
        >
          {error || "Product not found."}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "24px",
        maxWidth: "1100px",
        margin: "auto",
        background: "#f7f7f7",
        minHeight: "100vh",
      }}
    >
      <button
        onClick={() => navigate("/")}
        style={{
          background: "transparent",
          border: "1px solid #111",
          padding: "8px 12px",
          borderRadius: "6px",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          marginBottom: "18px",
        }}
      >
        <span style={{ fontSize: "18px" }}>←</span> Back to Menu
      </button>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: "18px",
          background: "white",
          borderRadius: "14px",
          border: "1px solid #eee",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
          overflow: "hidden",
        }}
      >
        <div style={{ background: "#fafafa" }}>
          <img
            src={product.image_url}
            alt={product.name}
            style={{
              width: "100%",
              height: "100%",
              maxHeight: "520px",
              objectFit: "cover",
              display: "block",
              borderBottomLeftRadius: "14px",
            }}
          />
        </div>

        <div
          style={{
            padding: "20px 22px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
          }}
        >
          <div>
            <h1 style={{ margin: "0 0 8px 0" }}>{product.name}</h1>
            <p style={{ margin: 0, color: "#666", lineHeight: 1.5 }}>
              {product.description}
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginTop: "6px",
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                background: "#111",
                color: "white",
                borderRadius: "10px",
                padding: "10px 14px",
                fontSize: "18px",
              }}
            >
              {product.price} THB
            </div>
            <span style={{ color: "#777", fontSize: "14px" }}>
              Price includes VAT (if applicable)
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "10px",
              marginTop: "4px",
            }}
          >
            <div
              style={{
                padding: "10px",
                border: "1px dashed #e0e0e0",
                borderRadius: "10px",
                background: "#fafafa",
              }}
            >
              <div style={{ fontSize: "12px", color: "#777" }}>Category</div>
              <div style={{ fontWeight: 600, marginTop: "4px" }}>
                {product.category || "General"}
              </div>
            </div>
            <div
              style={{
                padding: "10px",
                border: "1px dashed #e0e0e0",
                borderRadius: "10px",
                background: "#fafafa",
              }}
            >
              <div style={{ fontSize: "12px", color: "#777" }}>In stock</div>
              <div style={{ fontWeight: 600, marginTop: "4px" }}>
                {product.stock ?? "N/A"}
              </div>
            </div>
          </div>

          {message && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "8px",
                background: message.includes("Added") ? "#e7f7ec" : "#fff3f3",
                color: message.includes("Added") ? "#1f7a3d" : "#a33",
                border: message.includes("Added")
                  ? "1px solid #b6e2c5"
                  : "1px solid #f5c2c2",
              }}
            >
              {message}
            </div>
          )}

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "6px",
              alignItems: "center",
            }}
          >
            {cartQty > 0 ? (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  border: "1px solid #111",
                  borderRadius: "10px",
                  padding: "8px",
                  background: "#fff",
                }}
              >
                <button
                  onClick={() => decrementCart(product.id)}
                  disabled={adding}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "8px",
                    border: "1px solid #111",
                    background: "transparent",
                    cursor: "pointer",
                    fontSize: "18px",
                  }}
                >
                  –
                </button>
                <div
                  style={{
                    minWidth: "36px",
                    textAlign: "center",
                    fontWeight: 600,
                  }}
                >
                  {cartQty}
                </div>
                <button
                  onClick={() => addToCart(product.id)}
                  disabled={adding}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "8px",
                    border: "1px solid #111",
                    background: "#111",
                    color: "white",
                    cursor: "pointer",
                    fontSize: "18px",
                  }}
                >
                  +
                </button>
              </div>
            ) : (
              <button
                onClick={() => addToCart(product.id)}
                disabled={adding}
                style={{
                  background: "#111",
                  color: "white",
                  border: "none",
                  padding: "12px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "15px",
                  opacity: adding ? 0.85 : 1,
                }}
              >
                {adding ? "Adding..." : "Add to Cart"}
              </button>
            )}

            <button
              onClick={() => navigate("/cart")}
              style={{
                background: "transparent",
                border: "1px solid #111",
                padding: "12px 16px",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Go to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

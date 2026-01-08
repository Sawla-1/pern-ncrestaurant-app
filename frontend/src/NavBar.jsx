import { useNavigate } from "react-router-dom";

function CartIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="9" cy="21" r="1.2" />
      <circle cx="18" cy="21" r="1.2" />
      <path d="M4 5h2l1.2 10.2A1 1 0 0 0 8.2 16h9.6a1 1 0 0 0 .98-.8L20 8H6.3" />
      <path d="M6 5h14" />
    </svg>
  );
}

export default function NavBar() {
  const navigate = useNavigate();

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "white",
        borderBottom: "1px solid #eee",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "14px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            cursor: "pointer",
          }}
          onClick={() => navigate("/")}
        >
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              background: "#111",
              display: "grid",
              placeItems: "center",
              color: "white",
              fontWeight: 700,
              fontSize: "16px",
            }}
          >
            NC
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "16px", margin: 0 }}>
              New Centurion Restaurant
            </div>
            <div style={{ color: "#777", fontSize: "12px", margin: 0 }}>
              Your favorite Restaurant
            </div>
          </div>
        </div>

        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <button
            onClick={() => navigate("/order")}
            style={{
              background: "transparent",
              border: "1px solid #ddd",
              color: "#111",
              padding: "8px 12px",
              borderRadius: "10px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Orders
          </button>
          <button
            onClick={() => navigate("/cart")}
            aria-label="View cart"
            style={{
              background: "#111",
              color: "white",
              border: "none",
              padding: "9px 10px",
              borderRadius: "10px",
              cursor: "pointer",
              display: "grid",
              placeItems: "center",
              minWidth: "42px",
            }}
            title="View cart"
          >
            <CartIcon />
          </button>
        </nav>
      </div>
    </header>
  );
}

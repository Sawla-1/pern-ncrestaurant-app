import express from "express";
import pkg from "pg";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT || 5000;

const { Pool } = pkg;

// -----------------------------
// PostgreSQL Connection
// -----------------------------
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false,
});

// -----------------------------
// Express App Setup
// -----------------------------
const app = express();
app.use(express.json());
app.use(cors({
  origin: "https://frontend-0b93.onrender.com"
}));

// -----------------------------
// Serve Images Folder
// -----------------------------
app.use("/images", express.static("images"));
// Now you can open: http://localhost:5000/images/fried-rice.jpg

// -----------------------------
// Routes
// -----------------------------

// Test Route
app.get("/", (req, res) => {
  res.send("E-commerce API is running...");
});

// Get all products
app.get("/products", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM products ORDER BY id ASC");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// Get one product by ID
app.get("/products/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM products WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch product" });
  }
});

// Add to Cart
app.post("/cart/add", async (req, res) => {
  const { product_id } = req.body;
  const cartId = 1; // ONLY ONE CART FOR NOW

  try {
    // 1. Check product exists
    const productResult = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [product_id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = productResult.rows[0];

    // 2. Check if item already exists in cart
    const cartItemResult = await pool.query(
      "SELECT * FROM cart_items WHERE cart_id = $1 AND product_id = $2",
      [cartId, product_id]
    );

    if (cartItemResult.rows.length > 0) {
      // 3. Update quantity + subtotal
      const existing = cartItemResult.rows[0];
      const newQty = existing.quantity + 1;
      const newSubtotal = newQty * product.price;

      await pool.query(
        "UPDATE cart_items SET quantity = $1, subtotal = $2 WHERE id = $3",
        [newQty, newSubtotal, existing.id]
      );

      return res.json({
        message: "Cart updated (quantity increased)",
        item: { ...existing, quantity: newQty, subtotal: newSubtotal },
      });
    }

    // 4. Insert new cart item
    const subtotal = product.price * 1;

    await pool.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity, price_each, subtotal)
       VALUES ($1, $2, $3, $4, $5)`,
      [cartId, product_id, 1, product.price, subtotal]
    );

    res.json({
      message: "Product added to cart",
      item: {
        product_id,
        quantity: 1,
        price_each: product.price,
        subtotal,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Remove from Cart
app.delete("/cart/remove", async (req, res) => {
  const { product_id } = req.body;
  const cartId = 1; // ONLY ONE CART FOR NOW

  if (!product_id) {
    return res.status(400).json({ message: "product_id is required" });
  }

  try {
    const deleteResult = await pool.query(
      "DELETE FROM cart_items WHERE cart_id = $1 AND product_id = $2 RETURNING *",
      [cartId, product_id]
    );

    if (deleteResult.rows.length === 0) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    res.json({
      message: "Product removed from cart",
      removed: deleteResult.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Decrement quantity or remove item
app.post("/cart/decrement", async (req, res) => {
  const { product_id } = req.body;
  const cartId = 1; // ONLY ONE CART FOR NOW

  if (!product_id) {
    return res.status(400).json({ message: "product_id is required" });
  }

  try {
    const itemResult = await pool.query(
      "SELECT * FROM cart_items WHERE cart_id = $1 AND product_id = $2",
      [cartId, product_id]
    );

    if (itemResult.rows.length === 0) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    const existing = itemResult.rows[0];

    if (existing.quantity <= 1) {
      const deleteResult = await pool.query(
        "DELETE FROM cart_items WHERE id = $1 RETURNING *",
        [existing.id]
      );
      return res.json({
        message: "Item removed from cart",
        quantity: 0,
        removed: deleteResult.rows[0],
      });
    }

    const newQty = existing.quantity - 1;
    const newSubtotal = newQty * existing.price_each;

    const updated = await pool.query(
      "UPDATE cart_items SET quantity = $1, subtotal = $2 WHERE id = $3 RETURNING *",
      [newQty, newSubtotal, existing.id]
    );

    res.json({
      message: "Item quantity decreased",
      quantity: newQty,
      item: updated.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get Cart
app.get("/cart", async (req, res) => {
  const cartId = 1;

  const result = await pool.query(
    `SELECT cart_items.*, products.name, products.image_url
     FROM cart_items
     JOIN products ON products.id = cart_items.product_id
     WHERE cart_id = $1`,
    [cartId]
  );

  res.json(result.rows);
});

// Place Order
app.post("/orders/place", async (req, res) => {
  const cartId = 1;
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    // Fetch current cart items
    const cartItemsResult = await client.query(
      `SELECT * FROM cart_items WHERE cart_id = $1 ORDER BY id ASC`,
      [cartId]
    );

    if (cartItemsResult.rows.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const cartItems = cartItemsResult.rows;
    const total = cartItems.reduce(
      (sum, item) => sum + Number(item.subtotal || 0),
      0
    );

    // Detect order table name (orders/order)
    const orderTableResult = await client.query(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name IN ('orders', 'order')
       LIMIT 1`
    );

    if (orderTableResult.rows.length === 0) {
      return res
        .status(500)
        .json({ message: "orders table not found (orders/order)" });
    }

    const orderTable = orderTableResult.rows[0].table_name;

    // Detect a total column we can use
    const orderColumnsResult = await client.query(
      `SELECT column_name
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = $1`,
      [orderTable]
    );
    const orderColumns = orderColumnsResult.rows.map((r) => r.column_name);

    const totalColumn = orderColumns.includes("total_amount")
      ? "total_amount"
      : orderColumns.includes("total_price")
      ? "total_price"
      : orderColumns.includes("total")
      ? "total"
      : null;

    if (!totalColumn) {
      return res.status(500).json({
        message:
          "orders table is missing a total column (expected total_amount/total_price/total)",
      });
    }

    // Detect order items table name (order_items/order_item)
    const orderItemTableResult = await client.query(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name IN ('order_items', 'order_item')
       LIMIT 1`
    );

    if (orderItemTableResult.rows.length === 0) {
      return res.status(500).json({
        message: "order items table not found (order_items/order_item)",
      });
    }

    const orderItemTable = orderItemTableResult.rows[0].table_name;

    // Begin transaction
    await client.query("BEGIN");
    transactionStarted = true;

    // Create order row
    const orderResult = await client.query(
      `INSERT INTO ${orderTable} (${totalColumn}) VALUES ($1) RETURNING *`,
      [total]
    );
    const order = orderResult.rows[0];

    // Create order item rows
    for (const item of cartItems) {
      await client.query(
        `INSERT INTO ${orderItemTable} (order_id, product_id, quantity, price_each, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          order.id,
          item.product_id,
          item.quantity,
          item.price_each,
          item.subtotal,
        ]
      );
    }

    // Clear cart after order placement
    await client.query("DELETE FROM cart_items WHERE cart_id = $1", [cartId]);

    await client.query("COMMIT");
    transactionStarted = false;

    res.json({
      message: "Order placed successfully",
      order,
    });
  } catch (err) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }
    console.error("Place order error:", err);
    res.status(500).json({
      message: "Failed to place order",
      error: err.message,
    });
  } finally {
    client.release();
  }
});

// Get Orders (with items)
app.get("/orders", async (req, res) => {
  const client = await pool.connect();

  try {
    // Detect order table name (orders/order)
    const orderTableResult = await client.query(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name IN ('orders', 'order')
       LIMIT 1`
    );

    if (orderTableResult.rows.length === 0) {
      return res
        .status(500)
        .json({ message: "orders table not found (orders/order)" });
    }

    const orderTable = orderTableResult.rows[0].table_name;

    // Detect order items table name (order_items/order_item)
    const orderItemTableResult = await client.query(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_name IN ('order_items', 'order_item')
       LIMIT 1`
    );

    if (orderItemTableResult.rows.length === 0) {
      return res.status(500).json({
        message: "order items table not found (order_items/order_item)",
      });
    }

    const orderItemTable = orderItemTableResult.rows[0].table_name;

    // Fetch orders
    const ordersResult = await client.query(
      `SELECT * FROM ${orderTable} ORDER BY id DESC`
    );
    const orders = ordersResult.rows;

    if (orders.length === 0) {
      return res.json([]);
    }

    const orderIds = orders.map((o) => o.id);

    // Fetch items for these orders with product info
    const itemsResult = await client.query(
      `
        SELECT oi.*, p.name, p.image_url
        FROM ${orderItemTable} oi
        JOIN products p ON p.id = oi.product_id
        WHERE oi.order_id = ANY($1)
        ORDER BY oi.order_id ASC, oi.id ASC
      `,
      [orderIds]
    );

    const itemsByOrder = itemsResult.rows.reduce((acc, item) => {
      acc[item.order_id] = acc[item.order_id] || [];
      acc[item.order_id].push(item);
      return acc;
    }, {});

    const payload = orders.map((order) => ({
      ...order,
      items: itemsByOrder[order.id] || [],
    }));

    res.json(payload);
  } catch (err) {
    console.error("Get orders error:", err);
    res
      .status(500)
      .json({ message: "Failed to fetch orders", error: err.message });
  } finally {
    client.release();
  }
});

// -----------------------------
// Start Server
// -----------------------------
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

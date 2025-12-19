import express from "express";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

const router = express.Router();

// -------------------- Dashboard Stats --------------------
router.get("/dashboard", async (req, res) => {
  try {
    // Fetch data
    const products = await Product.find();
    const orders = await Order.find().sort({ created_at: -1 });

    // ✅ Only successful orders count
    const successfulOrders = orders.filter(order =>
      ["completed", "delivered", "paid"].includes(order.status)
    );

    // -------------------- Revenue (USD) --------------------
    const totalRevenue = successfulOrders.reduce(
      (sum, order) => sum + Number(order.total_amount || 0),
      0
    );

    // -------------------- Low Stock Products --------------------
    const lowStockProducts = products.filter(p => p.stock < 10);

    // -------------------- Last 7 Days --------------------
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split("T")[0];
    });

    // -------------------- Sales / Revenue Trend --------------------
    const salesByDay = last7Days.map(date => {
      const dayOrders = successfulOrders.filter(order =>
        (order.created_at || order.createdAt)
          .toISOString()
          .startsWith(date)
      );

      return {
        date: new Date(date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        sales: dayOrders.reduce(
          (sum, order) => sum + Number(order.total_amount || 0),
          0
        ),
      };
    });

    // -------------------- Response --------------------
    res.json({
      totalRevenue,                 // USD number
      totalOrders: successfulOrders.length,
      totalProducts: products.length,
      lowStockProducts,
      recentOrders: successfulOrders.slice(0, 5),
      salesByDay,
    });
  } catch (error) {
    console.error("❌ Dashboard stats error:", error.message);
    res.status(500).json({ error: "Failed to load dashboard stats" });
  }
});

export default router;

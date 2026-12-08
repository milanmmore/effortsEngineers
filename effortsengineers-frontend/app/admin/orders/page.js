"use client";
import React, { useEffect, useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import API from "@/lib/axiosClient";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    API.get("/orders")
      .then((res) => {
        const records = Array.isArray(res.data) ? res.data : [];
        setOrders(records.map((ord) => ({
            ...ord,
            id: ord.id,
            order_ref: `EE-ORD-${ord.id}`,
            status: String(ord.status || "pending").toLowerCase(),
          })));
      })
      .catch((error) => {
        console.error("Failed to load orders:", error);
        setLoadError("Order records could not be loaded.");
      });
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    setActionError("");
    try {
      const { data } = await API.put(`/orders/${id}`, { status: newStatus });
      setOrders((prev) => prev.map((order) => order.id === id ? { ...order, ...data } : order));
    } catch (error) {
      console.error("Failed to update order status:", error);
      setActionError("Order status could not be updated. Please retry.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "25px", flexWrap: "wrap", gap: "15px" }}>
        <div>
          <span className="eyebrow" style={{ color: "var(--primary)" }}>Consignment Logistics</span>
          <h1 style={{ fontSize: "2rem", margin: 0 }}>Order Fulfillment & Dispatches</h1>
          <p style={{ color: "var(--text-muted)", margin: "4px 0 0" }}>
            Track orders through warehouse packing, air cargo dispatch, and customer site delivery.
          </p>
        </div>
      </div>

      {loadError && <p role="alert">{loadError}</p>}
      {actionError && <p role="alert">{actionError}</p>}
      <div style={{ background: "white", borderRadius: "12px", border: "1px solid var(--line)", padding: "20px", overflowX: "auto" }}>
        <table className="quote-table" style={{ margin: 0 }}>
          <thead>
            <tr>
              <th>Order Ref</th>
              <th>Client / Destination</th>
              <th>Spares Dispatched</th>
              <th>Total (₹)</th>
              <th>Courier & AWB</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((ord) => (
              <tr key={ord.id}>
                <td><strong>{ord.order_ref}</strong></td>
                <td><strong>{ord.customer_name || (ord.customer_id ? `Customer #${ord.customer_id}` : "Customer not recorded")}</strong></td>
                <td style={{ fontSize: "0.85rem", color: "var(--navy)" }}>
                  {ord.product_name || (ord.product_id ? `Product #${ord.product_id}` : "Product not recorded")}
                  {ord.quantity ? ` · Qty ${ord.quantity}` : ""}
                </td>
                <td><strong>{ord.quotation_total != null ? `₹${Number(ord.quotation_total).toLocaleString("en-IN")}` : "Not recorded"}</strong></td>
                <td>
                  <div style={{ fontSize: "0.85rem" }}>{ord.courier || "Not recorded"}</div>
                  <code style={{ fontSize: "0.75rem", color: "var(--primary)" }}>{ord.awb_tracking || "Not recorded"}</code>
                </td>
                <td>
                  <span className={`badge ${ord.status === "delivered" ? "badge-in-stock" : (ord.status === "dispatched" ? "badge-order" : "badge-low-stock")}`}>
                    ● {ord.status}
                  </span>
                </td>
                <td>
                  <select
                    value={ord.status}
                    disabled={updatingId === ord.id}
                    onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                    style={{ padding: "6px 10px", border: "1px solid var(--line)", borderRadius: "4px", fontSize: "0.82rem", background: "white" }}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="packed (vci ready)">Packed (VCI Ready)</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loadError && orders.length === 0 && <p role="status">No orders found.</p>}
      </div>
    </AdminLayout>
  );
}

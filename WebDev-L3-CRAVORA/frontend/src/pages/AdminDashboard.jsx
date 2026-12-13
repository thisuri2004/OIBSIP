
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Clock,
  CheckCircle,
  TrendingUp,
  LogOut,
  RefreshCw,
  AlertCircle,
  PackageCheck,
} from "lucide-react";
import API from "../services/api";
import "./AdminDashboard.css";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const filteredOrders = recentOrders.filter((order) => {
  const search = searchTerm.toLowerCase().trim();

  const matchesSearch =
    order.customer?.name?.toLowerCase().includes(search) ||
    order.customer?.phone?.includes(search) ||
    order._id?.toLowerCase().includes(search);

  const matchesStatus =
    statusFilter === "all" ||
    order.orderStatus === statusFilter;

  return matchesSearch && matchesStatus;
});

  const user = JSON.parse(
    localStorage.getItem("cravoraUser") || "null"
  );

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [dashboardResponse, ordersResponse] = await Promise.all([
        API.get("/admin/dashboard"),
        API.get("/admin/orders"),
      ]);

      setStats(dashboardResponse.data.stats);
      setRecentOrders(ordersResponse.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("cravoraToken")) {
      navigate("/login");
      return;
    }

    if (user?.role !== "admin") {
      navigate("/");
      return;
    }

    loadDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("cravoraToken");
    localStorage.removeItem("cravoraUser");
    navigate("/login");
  };

  const handleStatusChange = (orderId, newStatus) => {
    setRecentOrders((currentOrders) =>
      currentOrders.map((order) =>
        order._id === orderId
          ? { ...order, selectedStatus: newStatus }
          : order
      )
    );
  };

  const updateOrderStatus = async (order) => {
    try {
      setUpdatingOrder(order._id);
      setError("");
      setSuccess("");

      const newStatus = order.selectedStatus || order.orderStatus;

      await API.patch(`/admin/orders/${order._id}/status`, {
        orderStatus: newStatus,
      });

      setRecentOrders((currentOrders) =>
        currentOrders.map((item) =>
          item._id === order._id
            ? {
                ...item,
                orderStatus: newStatus,
                selectedStatus: newStatus,
              }
            : item
        )
      );

      setSuccess("Order status updated successfully!");

      const dashboardResponse = await API.get("/admin/dashboard");
      setStats(dashboardResponse.data.stats);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update order status."
      );
    } finally {
      setUpdatingOrder("");
    }
  };

  const cards = [
    {
      title: "Total Customers",
      value: stats?.totalUsers ?? 0,
      icon: Users,
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingBag,
    },
    {
      title: "Pending Orders",
      value: stats?.pendingOrders ?? 0,
      icon: Clock,
    },
    {
      title: "Preparing Orders",
      value: stats?.preparingOrders ?? 0,
      icon: RefreshCw,
    },
    {
      title: "Delivered Orders",
      value: stats?.deliveredOrders ?? 0,
      icon: CheckCircle,
    },
    {
      title: "Total Revenue",
      value: `LKR ${(stats?.totalRevenue ?? 0).toLocaleString()}`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-logo">
          CRAV<span>O</span>RA.
        </Link>

        <p className="admin-menu-label">MAIN MENU</p>

        <div className="admin-nav-item active">
          <LayoutDashboard size={19} />
          Dashboard
        </div>

        <div className="admin-nav-item">
          <ShoppingBag size={19} />
          Orders
        </div>

        <div className="admin-nav-item">
          <Users size={19} />
          Customers
        </div>

        <button className="admin-logout" onClick={handleLogout}>
          <LogOut size={19} />
          Sign Out
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <span className="admin-eyebrow">CRAVORA MANAGEMENT</span>
            <h1>Dashboard<span>.</span></h1>
            <p>Welcome back, {user?.name || "Admin"}.</p>
          </div>

          <button
            className="admin-refresh"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {error && (
          <div className="admin-error">
            <AlertCircle size={19} />
            {error}
          </div>
        )}

        {success && (
          <div className="admin-success">
            <CheckCircle size={19} />
            {success}
          </div>
        )}

        <section className="admin-stats-grid">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <article className="admin-stat-card" key={card.title}>
                <div className="admin-stat-icon">
                  <Icon size={22} />
                </div>

                <p>{card.title}</p>

                <h2>{loading ? "..." : card.value}</h2>
              </article>
            );
          })}
        </section>

        <section className="admin-orders-section">
          <div className="admin-section-heading">
  <div>
    <span className="admin-eyebrow">ORDER MANAGEMENT</span>
    <h2>All Customer Orders</h2>
    <p className="admin-results-count">
      Showing {filteredOrders.length} of {recentOrders.length} orders
    </p>
  </div>
</div>

<div className="admin-order-filters">
  <div className="admin-search-box">
    <input
      type="text"
      placeholder="Search by customer, phone or order ID..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
    />
  </div>

  <select
    className="admin-filter-select"
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <option value="all">All Orders</option>

    {ORDER_STATUSES.map((status) => (
      <option key={status} value={status}>
        {status.replaceAll("_", " ")}
      </option>
    ))}
  </select>
</div>

          {loading ? (
            <p className="admin-empty">Loading orders...</p>
          ) : recentOrders.length === 0 ? (
  <p className="admin-empty">No orders found yet.</p>
) : filteredOrders.length === 0 ? (
  <p className="admin-empty">
    No orders match your search or selected filter.
  </p>
) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Current Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <strong>
                          {order.customer?.name || "Customer"}
                        </strong>
                        <br />
                        <small>{order.customer?.phone || ""}</small>
                      </td>

                      <td>{order.items?.length || 0} items</td>

                      <td>
                        LKR {(order.totalAmount || 0).toLocaleString()}
                      </td>

                      <td>
                        <span className="admin-status">
                          {order.paymentStatus}
                        </span>
                      </td>

                      <td>
                        <span className="admin-status">
                          {order.orderStatus?.replaceAll("_", " ")}
                        </span>
                      </td>

                      <td>
                        <div className="admin-status-controls">
                          <select
                            value={
                              order.selectedStatus || order.orderStatus
                            }
                            onChange={(e) =>
                              handleStatusChange(
                                order._id,
                                e.target.value
                              )
                            }
                            disabled={updatingOrder === order._id}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status.replaceAll("_", " ")}
                              </option>
                            ))}
                          </select>

                          <button
                            className="admin-update-button"
                            onClick={() => updateOrderStatus(order)}
                            disabled={
                              updatingOrder === order._id ||
                              (order.selectedStatus || order.orderStatus) ===
                                order.orderStatus
                            }
                          >
                            {updatingOrder === order._id ? (
                              <RefreshCw size={15} />
                            ) : (
                              <PackageCheck size={15} />
                            )}
                            Update
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;


import { useState, useEffect } from "react";
import API from "./api";
import Employee from "./Employee";
import Department from "./Department";
import Attendance from "./Attendance";
import LeaveManagement from "./LeaveManagement";
import SalaryStructure from "./SalaryStructure";
import Payroll from "./Payroll";
import PayrollItems from "./PayrollItems";
import Payslips from "./Payslips";
import Holidays from "./Holidays";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [activePage, setActivePage] = useState("Dashboard");

  const [employeeCount, setEmployeeCount] = useState(0);
  const [departmentCount, setDepartmentCount] = useState(0);
  const [attendanceCount, setAttendanceCount] = useState(0);
  const [leaveCount, setLeaveCount] = useState(0);
  const [salaryStructureCount, setSalaryStructureCount] = useState(0);
  const [payrollRunCount, setPayrollRunCount] = useState(0);
  const [payrollItemCount, setPayrollItemCount] = useState(0);

  const menuItems = [
    { name: "Dashboard", icon: "⌂" },
    { name: "Employees", icon: "♟" },
    { name: "Departments", icon: "▦" },
    { name: "Attendance", icon: "▣" },
    { name: "Leave Management", icon: "▤" },
    { name: "Salary Structure", icon: "₹" },
    { name: "Payroll", icon: "▧" },
    { name: "Payroll Items", icon: "₹" },
    { name: "Payslips", icon: "▤" },
    { name: "Holidays", icon: "▣" },
  ];

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        username,
        password,
      });

      const data = response.data;

      localStorage.setItem("token", data.token);
      localStorage.setItem("username", data.username);
      localStorage.setItem("role", data.role);
      localStorage.setItem("userId", data.userId);

      setLoggedIn(true);
      setActivePage("Dashboard");
    } catch (err) {
      console.error("Login Error:", err.response?.data || err.message);

      setError(
        err.response?.data?.message ||
          (typeof err.response?.data === "string"
            ? err.response.data
            : null) ||
          err.message ||
          "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!loggedIn) return;

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const requests = [
      { url: "/employees", update: setEmployeeCount },
      { url: "/departments", update: setDepartmentCount },
      { url: "/attendance", update: setAttendanceCount },
      { url: "/leave-requests", update: setLeaveCount },
      { url: "/salary-structures", update: setSalaryStructureCount },
      { url: "/payroll-runs", update: setPayrollRunCount },
      { url: "/payroll-items", update: setPayrollItemCount },
    ];

    const fetchDashboardData = async () => {
      await Promise.all(
        requests.map(async ({ url, update }) => {
          try {
            const response = await API.get(url, { headers });

            if (Array.isArray(response.data)) {
              update(response.data.length);
            }
          } catch (err) {
            console.error(
              `${url} API Error:`,
              err.response?.status,
              err.response?.data || err.message
            );
          }
        })
      );
    };

    fetchDashboardData();
  }, [loggedIn]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");

    setLoggedIn(false);
    setActivePage("Dashboard");
    setUsername("");
    setPassword("");
    setEmployeeCount(0);
    setDepartmentCount(0);
    setAttendanceCount(0);
    setLeaveCount(0);
    setSalaryStructureCount(0);
    setPayrollRunCount(0);
    setPayrollItemCount(0);
  };

  const stats = [
    {
      title: "Total Employees",
      value: employeeCount,
      icon: "♟",
      color: "blue",
    },
    {
      title: "Departments",
      value: departmentCount,
      icon: "▦",
      color: "purple",
    },
    {
      title: "Attendance Today",
      value: attendanceCount,
      icon: "▣",
      color: "green",
    },
    {
      title: "Leave Requests",
      value: leaveCount,
      icon: "₹",
      color: "orange",
    },
  ];

  const descriptions = {
    Employees: "Manage employee details and information.",
    Departments: "Manage company departments.",
    Attendance: "View and manage employee attendance.",
    "Leave Management": "Manage employee leave requests.",
    "Salary Structure": "Manage employee salary structures.",
    Payroll: "Manage payroll runs.",
    "Payroll Items": "Manage employee salary details and payroll calculations.",
    Payslips: "View and download employee payslips.",
    Holidays: "Manage company holidays.",
  };

  if (loggedIn) {
    return (
      <div className="dashboard">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon">♟</div>
            <h2>HR & Payroll</h2>
            <p>Management System</p>
          </div>

          <p className="admin-label">MAIN MENU</p>

          <nav className="sidebar-nav">
            {menuItems.map((item) => (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </nav>

          <button className="logout-btn" onClick={handleLogout}>
            <span>⇥</span> Logout
          </button>
        </aside>

        <main className="dashboard-content">
          <header className="topbar">
            <div className="topbar-search">
              <span>⌕</span>
              <input placeholder="Search employees, departments..." />
            </div>

            <div className="user-info">
              <div className="notification-icon">♧</div>

              <div className="user-avatar">
                {(localStorage.getItem("username") || "A")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <strong>{localStorage.getItem("username")}</strong>
                <span>{localStorage.getItem("role")}</span>
              </div>
            </div>
          </header>

          {activePage === "Dashboard" ? (
            <div className="dashboard-main">
              <section className="welcome-banner">
                <div>
                  <span className="welcome-tag">ADMIN DASHBOARD</span>
                  <h1>
                    Welcome Back, {localStorage.getItem("username")}! 👋
                  </h1>
                  <p>
                    Here's what's happening with your HR & Payroll today.
                  </p>
                </div>

                <div className="welcome-art">👨‍💼</div>
              </section>

              <section className="stats-grid">
                {stats.map((stat) => (
                  <div className="stat-card" key={stat.title}>
                    <div className={`stat-icon ${stat.color}`}>
                      {stat.icon}
                    </div>
                    <div className="stat-info">
                      <h3>{stat.value}</h3>
                      <p>{stat.title}</p>
                    </div>
                    <span className="stat-arrow">↗</span>
                  </div>
                ))}
              </section>

              <section className="analytics-grid">
                <div className="dashboard-panel employee-overview">
                  <div className="panel-heading">
                    <div>
                      <h2>▥ Employee Overview</h2>
                      <p>Current employee records</p>
                    </div>
                    <span className="panel-menu">•••</span>
                  </div>

                  <div className="employee-chart">
                    <div className="chart-circle">
                      <div>
                        <strong>{employeeCount}</strong>
                        <span>Total</span>
                      </div>
                    </div>

                    <div className="chart-legend">
                      <p>
                        <span className="legend-dot active-dot"></span>
                        Employees
                      </p>
                      <strong>{employeeCount}</strong>

                      <p>
                        <span className="legend-dot inactive-dot"></span>
                        Departments
                      </p>
                      <strong>{departmentCount}</strong>
                    </div>
                  </div>
                </div>

                <div className="dashboard-panel payroll-overview">
                  <div className="panel-heading">
                    <div>
                      <h2>↗ Payroll Summary</h2>
                      <p>Payroll activity overview</p>
                    </div>
                    <span className="panel-menu">•••</span>
                  </div>

                  <div className="payroll-number">
                    <h1>{payrollRunCount}</h1>
                    <p>Payroll Runs</p>
                  </div>

                  <div className="payroll-bars">
                    {[35, 55, 45, 70, 60, 85, 75, 100].map(
                      (height, index) => (
                        <div
                          key={index}
                          className="payroll-bar"
                          style={{ height: `${height}%` }}
                        ></div>
                      )
                    )}
                  </div>

                  <p className="chart-caption">Payroll run records</p>
                </div>

                <div className="dashboard-panel quick-actions">
                  <div className="panel-heading">
                    <div>
                      <h2>⭐ Quick Actions</h2>
                      <p>Frequently used operations</p>
                    </div>
                  </div>

                  <div className="action-grid">
                    <button
                      onClick={() => setActivePage("Employees")}
                      className="action-btn purple-action"
                    >
                      ♟<span>Add Employee</span>
                    </button>

                    <button
                      onClick={() => setActivePage("Attendance")}
                      className="action-btn teal-action"
                    >
                      ▣<span>Attendance</span>
                    </button>

                    <button
                      onClick={() => setActivePage("Payroll")}
                      className="action-btn green-action"
                    >
                      ₹<span>Process Payroll</span>
                    </button>

                    <button
                      onClick={() => setActivePage("Payslips")}
                      className="action-btn blue-action"
                    >
                      ▤<span>Generate Payslip</span>
                    </button>
                  </div>
                </div>
              </section>

              <section className="bottom-grid">
                <div className="dashboard-panel system-overview">
                  <div className="panel-heading">
                    <div>
                      <h2>▣ System Overview</h2>
                      <p>Your HR management at a glance</p>
                    </div>
                  </div>

                  <div className="overview-list">
                    <div>
                      <span>Salary Structures</span>
                      <strong>{salaryStructureCount}</strong>
                    </div>

                    <div>
                      <span>Payroll Runs</span>
                      <strong>{payrollRunCount}</strong>
                    </div>

                    <div>
                      <span>Payroll Items</span>
                      <strong>{payrollItemCount}</strong>
                    </div>

                    <div>
                      <span>Attendance Records</span>
                      <strong>{attendanceCount}</strong>
                    </div>
                  </div>
                </div>

                <div className="promo-card">
                  <span>HR MANAGEMENT</span>
                  <h2>Streamline Your HR Operations</h2>
                  <p>
                    Manage employees, payroll and attendance with ease.
                  </p>

                  <button onClick={() => setActivePage("Employees")}>
                    Manage Employees →
                  </button>

                  <div className="promo-decoration">✦</div>
                </div>
              </section>
            </div>
          ) : activePage === "Employees" ? (
            <div className="page-content">
              <Employee />
            </div>
          ) : activePage === "Departments" ? (
            <div className="page-content">
              <Department />
            </div>
          ) : activePage === "Attendance" ? (
            <div className="page-content">
              <Attendance />
            </div>
          ) : activePage === "Leave Management" ? (
            <div className="page-content">
              <LeaveManagement />
            </div>
          ) : activePage === "Salary Structure" ? (
            <div className="page-content">
              <SalaryStructure />
            </div>
          ) : activePage === "Payroll" ? (
            <div className="page-content">
              <Payroll />
            </div>
          ) : activePage === "Payroll Items" ? (
            <div className="page-content">
              <PayrollItems />
            </div>
          ) : activePage === "Payslips" ? (
            <div className="page-content">
              <Payslips />
            </div>
          ) : activePage === "Holidays" ? (
            <div className="page-content">
              <Holidays />
            </div>
          ) : (
            <div className="page-content">
              <div className="dashboard-panel placeholder-panel">
                <h2>{activePage}</h2>
                <p>{descriptions[activePage]}</p>
                <p className="development-message">
                  {activePage} page is ready for development.
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-icon">♟</div>

        <h1>HR & Payroll</h1>
        <p className="subtitle">Management System</p>

        <form onSubmit={handleLogin}>
          <label>Username</label>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="login-error">{String(error)}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login →"}
          </button>
        </form>

        <p className="footer-text">
          Secure Employee & Payroll Management
        </p>
      </div>
    </div>
  );
}

export default App;

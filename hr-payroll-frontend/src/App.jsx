
import { useState, useEffect } from "react";
import API from "./api";
import Employee from "./Employee";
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
    "Dashboard",
    "Employees",
    "Departments",
    "Attendance",
    "Leave Management",
    "Salary Structure",
    "Payroll",
    "Payslips",
    "Holidays",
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

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const requests = [
      { url: "/employees", update: setEmployeeCount },
      { url: "/departments", update: setDepartmentCount },
      { url: "/attendance", update: setAttendanceCount },
      { url: "/leaves", update: setLeaveCount },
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

  const getPageDescription = () => {
    const descriptions = {
      Employees: "Manage employee details and information.",
      Departments: "Manage company departments.",
      Attendance: "View and manage employee attendance.",
      "Leave Management": "Manage employee leave requests.",
      "Salary Structure": "Manage employee salary structures.",
      Payroll: "Manage payroll runs and payroll items.",
      Payslips: "View and download employee payslips.",
      Holidays: "Manage company holidays.",
    };

    return descriptions[activePage] || "";
  };

  if (loggedIn) {
    return (
      <div className="dashboard">
        <aside className="sidebar">
          <h2>HR & Payroll</h2>
          <p className="admin-label">ADMIN PANEL</p>

          <nav>
            {menuItems.map((item) => (
              <a
                key={item}
                href="#"
                className={activePage === item ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  setActivePage(item);
                }}
              >
                {item}
              </a>
            ))}
          </nav>

          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </aside>

        <main className="dashboard-content">
          <header className="dashboard-header">
            <div>
              <h1>{activePage}</h1>
              <p>HR & Payroll Management System</p>
            </div>

            <div className="user-info">
              <strong>{localStorage.getItem("username")}</strong>
              <span>{localStorage.getItem("role")}</span>
            </div>
          </header>

          {activePage === "Dashboard" ? (
            <>
              <h2 className="welcome-text">
                Welcome, {localStorage.getItem("username")}!
              </h2>

              <div className="stats-grid">
                <div className="stat-card">
                  <h3>Total Employees</h3>
                  <p>{employeeCount}</p>
                </div>

                <div className="stat-card">
                  <h3>Departments</h3>
                  <p>{departmentCount}</p>
                </div>

                <div className="stat-card">
                  <h3>Attendance</h3>
                  <p>{attendanceCount}</p>
                </div>

                <div className="stat-card">
                  <h3>Leave Requests</h3>
                  <p>{leaveCount}</p>
                </div>

                <div className="stat-card">
                  <h3>Salary Structures</h3>
                  <p>{salaryStructureCount}</p>
                </div>

                <div className="stat-card">
                  <h3>Payroll Runs</h3>
                  <p>{payrollRunCount}</p>
                </div>

                <div className="stat-card">
                  <h3>Payroll Items</h3>
                  <p>{payrollItemCount}</p>
                </div>
              </div>

              <div className="dashboard-panel">
                <h2>System Overview</h2>
                <p>
                  Welcome to the HR & Payroll Management System.
                  Use the navigation menu to manage employees,
                  attendance, leaves and payroll operations.
                </p>
              </div>
            </>
          ) : activePage === "Employees" ? (
            <Employee />
          ) : (
            <div className="dashboard-panel">
              <h2>{activePage}</h2>
              <p>{getPageDescription()}</p>
              <p style={{ marginTop: "15px" }}>
                {activePage} page is ready for development.
              </p>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-icon">HR</div>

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

          {error && (
            <p style={{ color: "red", marginTop: "12px" }}>
              {String(error)}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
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

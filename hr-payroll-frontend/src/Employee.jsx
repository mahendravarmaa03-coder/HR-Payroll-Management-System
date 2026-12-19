
import { useEffect, useState } from "react";
import API from "./api";

function Employee() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  const [formData, setFormData] = useState({
    employeeCode: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "",
    joiningDate: "",
    designation: "",
    employmentStatus: "ACTIVE",
    basicSalary: "",
    departmentId: "1",
  });

  const fetchEmployees = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      const response = await API.get("/employees", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setEmployees(response.data);
    } catch (err) {
      console.error("Fetch Employees Error:", err);
      setError("Unable to load employees.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const token = localStorage.getItem("token");

      const employeeData = {
        employeeCode: formData.employeeCode,
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        gender: formData.gender,
        joiningDate: formData.joiningDate || null,
        designation: formData.designation,
        employmentStatus: formData.employmentStatus,
        basicSalary: Number(formData.basicSalary),
        department: {
          departmentId: Number(formData.departmentId),
        },
      };

      await API.post("/employees", employeeData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessage("Employee added successfully!");

      setFormData({
        employeeCode: "",
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        gender: "",
        joiningDate: "",
        designation: "",
        employmentStatus: "ACTIVE",
        basicSalary: "",
        departmentId: "1",
      });

      setShowForm(false);
      await fetchEmployees();

    } catch (err) {
      console.error(
        "Add Employee Error:",
        err.response?.data || err.message
      );

      setError(
        typeof err.response?.data === "string"
          ? err.response.data
          : err.response?.data?.message || "Unable to add employee."
      );
    }
  };

  const filteredEmployees = employees.filter((employee) =>
    `${employee.fullName} ${employee.employeeCode} ${employee.email} ${employee.designation}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="employee-page">

      <div className="employee-header">
        <div>
          <span className="employee-breadcrumb">HR MANAGEMENT / EMPLOYEES</span>
          <h2>Employee Management</h2>
          <p>Manage your employees and their information.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "✕ Close Form" : "+ Add New Employee"}
        </button>
      </div>

      <div className="employee-summary">
        <div className="employee-summary-icon">♙</div>
        <div>
          <p>Total Employees</p>
          <h2>{employees.length}</h2>
        </div>
      </div>

      {message && (
        <div className="employee-success">{message}</div>
      )}

      {error && (
        <div className="employee-error">{error}</div>
      )}

      {showForm && (
        <div className="employee-form-card">
          <div className="employee-form-heading">
            <div>
              <h3>Add New Employee</h3>
              <p>Enter the employee details below.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="employee-form-grid">

              <div className="employee-field">
                <label>Employee Code *</label>
                <input name="employeeCode" placeholder="EMP001" value={formData.employeeCode} onChange={handleChange} required />
              </div>

              <div className="employee-field">
                <label>First Name *</label>
                <input name="firstName" placeholder="Enter first name" value={formData.firstName} onChange={handleChange} required />
              </div>

              <div className="employee-field">
                <label>Last Name</label>
                <input name="lastName" placeholder="Enter last name" value={formData.lastName} onChange={handleChange} />
              </div>

              <div className="employee-field">
                <label>Email Address *</label>
                <input name="email" type="email" placeholder="employee@example.com" value={formData.email} onChange={handleChange} required />
              </div>

              <div className="employee-field">
                <label>Phone Number</label>
                <input name="phone" placeholder="Enter phone number" value={formData.phone} onChange={handleChange} />
              </div>

              <div className="employee-field">
                <label>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="employee-field">
                <label>Joining Date</label>
                <input name="joiningDate" type="date" value={formData.joiningDate} onChange={handleChange} />
              </div>

              <div className="employee-field">
                <label>Designation</label>
                <input name="designation" placeholder="e.g. Software Developer" value={formData.designation} onChange={handleChange} />
              </div>

              <div className="employee-field">
                <label>Basic Salary *</label>
                <input name="basicSalary" type="number" min="0" placeholder="Enter salary" value={formData.basicSalary} onChange={handleChange} required />
              </div>

              <div className="employee-field">
                <label>Department ID *</label>
                <input name="departmentId" type="number" min="1" placeholder="Department ID" value={formData.departmentId} onChange={handleChange} required />
              </div>

            </div>

            <div className="employee-form-actions">
              <button
                type="button"
                className="cancel-employee-btn"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="save-employee-btn">
                Save Employee
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="employee-table-card">

        <div className="employee-table-heading">
          <div>
            <h3>Employee Directory</h3>
            <p>All registered employee details</p>
          </div>

          <div className="employee-table-actions">
            <input
              className="employee-search"
              placeholder="Search employees..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button
              className="refresh-employee-btn"
              onClick={fetchEmployees}
            >
              ↻ Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <p className="employee-loading">Loading employees...</p>
        ) : (
          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Employee</th>
                  <th>Employee Code</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Designation</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((employee) => (
                    <tr key={employee.employeeId}>
                      <td>#{employee.employeeId}</td>
                      <td>
                        <div className="employee-name-cell">
                          <div className="employee-table-avatar">
                            {employee.firstName?.charAt(0)?.toUpperCase() || "E"}
                          </div>
                          <strong>{employee.fullName}</strong>
                        </div>
                      </td>
                      <td>{employee.employeeCode}</td>
                      <td>{employee.email}</td>
                      <td>{employee.phone || "-"}</td>
                      <td>{employee.designation || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="employee-empty">
                      No employees found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="employee-table-footer">
          Showing {filteredEmployees.length} of {employees.length} employees
        </div>

      </div>
    </div>
  );
}

export default Employee;

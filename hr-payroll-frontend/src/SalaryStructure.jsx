
import { useEffect, useState } from "react";
import API from "./api";

function SalaryStructure() {
  const [salaryStructures, setSalaryStructures] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    employeeId: "",
    basicSalary: "",
    hra: "",
    da: "",
    allowances: "",
    deductions: "",
    effectiveFrom: "",
  });

  const token = localStorage.getItem("token");
  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [salaryResponse, employeeResponse] = await Promise.all([
        API.get("/salary-structures", { headers }),
        API.get("/employees", { headers }),
      ]);

      setSalaryStructures(
        Array.isArray(salaryResponse.data) ? salaryResponse.data : []
      );

      setEmployees(
        Array.isArray(employeeResponse.data) ? employeeResponse.data : []
      );
    } catch (err) {
      console.error("Salary Structure Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load salary structures. Please check backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      employeeId: "",
      basicSalary: "",
      hra: "",
      da: "",
      allowances: "",
      deductions: "",
      effectiveFrom: "",
    });

    setEditingId(null);
    setShowForm(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const payload = {
      employee: {
        employeeId: Number(formData.employeeId),
      },
      basicSalary: Number(formData.basicSalary),
      hra: Number(formData.hra || 0),
      da: Number(formData.da || 0),
      allowances: Number(formData.allowances || 0),
      deductions: Number(formData.deductions || 0),
      effectiveFrom: formData.effectiveFrom,
    };

    try {
      if (editingId) {
        await API.put(`/salary-structures/${editingId}`, payload, {
          headers,
        });
        setSuccess("Salary structure updated successfully!");
      } else {
        await API.post("/salary-structures", payload, { headers });
        setSuccess("Salary structure added successfully!");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error("Save Salary Error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          "Unable to save salary structure. Check the backend fields."
      );
    }
  };

  const handleEdit = (salary) => {
    setFormData({
      employeeId: salary.employee?.employeeId || "",
      basicSalary: salary.basicSalary ?? "",
      hra: salary.hra ?? "",
      da: salary.da ?? "",
      allowances: salary.allowances ?? "",
      deductions: salary.deductions ?? "",
      effectiveFrom: salary.effectiveFrom || "",
    });

    setEditingId(salary.salaryStructureId);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this salary structure?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await API.delete(`/salary-structures/${id}`, { headers });
      setSuccess("Salary structure deleted successfully!");
      await fetchData();
    } catch (err) {
      console.error("Delete Salary Error:", err.response?.data || err);
      setError(
        err.response?.data?.message ||
          "Unable to delete salary structure."
      );
    }
  };

  const formatAmount = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });

  return (
    <div className="employee-page">
      <div className="employee-header">
        <div>
          <div className="employee-breadcrumb">
            Dashboard / Salary Structure
          </div>
          <h1>Salary Structure</h1>
          <p>Manage employee salary components and deductions.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setSuccess("");
          }}
        >
          + Add Salary Structure
        </button>
      </div>

      <div className="employee-summary">
        <div className="employee-summary-icon">₹</div>
        <div>
          <h3>{salaryStructures.length}</h3>
          <p>Total Salary Structures</p>
        </div>
      </div>

      {success && <div className="employee-success">{success}</div>}
      {error && <div className="employee-error">{error}</div>}

      {showForm && (
        <div className="employee-form-card">
          <div className="employee-form-heading">
            <h2>
              {editingId ? "Update Salary Structure" : "Add Salary Structure"}
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="employee-form-grid">
              <div className="employee-field">
                <label>Employee *</label>
                <select
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Employee</option>
                  {employees.map((employee) => (
                    <option
                      key={employee.employeeId}
                      value={employee.employeeId}
                    >
                      {employee.firstName} {employee.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="employee-field">
                <label>Basic Salary *</label>
                <input
                  type="number"
                  name="basicSalary"
                  value={formData.basicSalary}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div className="employee-field">
                <label>HRA</label>
                <input
                  type="number"
                  name="hra"
                  value={formData.hra}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="employee-field">
                <label>DA</label>
                <input
                  type="number"
                  name="da"
                  value={formData.da}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="employee-field">
                <label>Other Allowances</label>
                <input
                  type="number"
                  name="allowances"
                  value={formData.allowances}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="employee-field">
                <label>Deductions</label>
                <input
                  type="number"
                  name="deductions"
                  value={formData.deductions}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="employee-field">
                <label>Effective From *</label>
                <input
                  type="date"
                  name="effectiveFrom"
                  value={formData.effectiveFrom}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="employee-form-actions">
              <button
                type="button"
                className="cancel-employee-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit" className="save-employee-btn">
                {editingId ? "Update Salary" : "Save Salary"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="employee-table-card">
        <div className="employee-table-heading">
          <div>
            <h2>Salary Records</h2>
            <p>All employee salary structure records</p>
          </div>

          <button className="refresh-employee-btn" onClick={fetchData}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="employee-loading">Loading salary records...</div>
        ) : salaryStructures.length === 0 ? (
          <div className="employee-empty">
            No salary structures found. Add your first salary structure.
          </div>
        ) : (
          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Employee</th>
                  <th>Basic Salary</th>
                  <th>HRA</th>
                  <th>DA</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th>Effective From</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {salaryStructures.map((salary) => (
                  <tr key={salary.salaryStructureId}>
                    <td>{salary.salaryStructureId}</td>
                    <td>
                      {salary.employee
                        ? `${salary.employee.firstName || ""} ${
                            salary.employee.lastName || ""
                          }`
                        : "Employee"}
                    </td>
                    <td>{formatAmount(salary.basicSalary)}</td>
                    <td>{formatAmount(salary.hra)}</td>
                    <td>{formatAmount(salary.da)}</td>
                    <td>{formatAmount(salary.allowances)}</td>
                    <td>{formatAmount(salary.deductions)}</td>
                    <td>{salary.effectiveFrom || "-"}</td>
                    <td>
                      <div className="attendance-actions">
                        <button
                          className="attendance-edit-btn"
                          onClick={() => handleEdit(salary)}
                        >
                          Edit
                        </button>

                        <button
                          className="attendance-delete-btn"
                          onClick={() =>
                            handleDelete(salary.salaryStructureId)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default SalaryStructure;

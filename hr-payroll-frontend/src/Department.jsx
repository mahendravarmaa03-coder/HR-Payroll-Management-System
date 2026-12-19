
import { useEffect, useState } from "react";
import API from "./api";

function Department() {
  const [departments, setDepartments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    departmentName: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  const fetchDepartments = async () => {
    try {
      const response = await API.get("/departments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDepartments(response.data);
    } catch (err) {
      setError("Unable to load departments.");
    }
  };

  useEffect(() => {
    fetchDepartments();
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
    setSuccess("");

    try {
      await API.post("/departments", formData, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSuccess("Department added successfully!");
      setFormData({ departmentName: "", description: "" });
      setShowForm(false);
      fetchDepartments();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to add department."
      );
    }
  };

  return (
    <div className="employee-page">
      <div className="employee-header">
        <div>
          <div className="employee-breadcrumb">Management / Departments</div>
          <h1>Department Management</h1>
          <p>Manage your organization's departments.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={() => setShowForm(!showForm)}
        >
          + Add Department
        </button>
      </div>

      <div className="employee-summary">
        <div className="employee-summary-icon">🏢</div>
        <div>
          <h2>{departments.length}</h2>
          <p>Total Departments</p>
        </div>
      </div>

      {success && <div className="employee-success">{success}</div>}
      {error && <div className="employee-error">{error}</div>}

      {showForm && (
        <div className="employee-form-card">
          <div className="employee-form-heading">
            <h2>Add New Department</h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="employee-form-grid">
              <div className="employee-field">
                <label>Department Name *</label>
                <input
                  type="text"
                  name="departmentName"
                  value={formData.departmentName}
                  onChange={handleChange}
                  placeholder="Enter department name"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Description</label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter description"
                />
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
                Save Department
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="employee-table-card">
        <div className="employee-table-heading">
          <div>
            <h2>All Departments</h2>
            <p>Department details and information</p>
          </div>
          <button
            className="refresh-employee-btn"
            onClick={fetchDepartments}
          >
            ↻ Refresh
          </button>
        </div>

        <div className="employee-table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Department Name</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              {departments.length > 0 ? (
                departments.map((department) => (
                  <tr key={department.departmentId}>
                    <td>#{department.departmentId}</td>
                    <td>
                      <div className="employee-name-cell">
                        <div className="employee-table-avatar">🏢</div>
                        <strong>{department.departmentName}</strong>
                      </div>
                    </td>
                    <td>{department.description || "—"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="employee-empty">
                    No departments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Department;

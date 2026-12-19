
import { useEffect, useState } from "react";
import API from "./api";

function Payroll() {
  const [payrollRuns, setPayrollRuns] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    periodStart: "",
    periodEnd: "",
    status: "DRAFT",
    processedBy: "",
    approvedAt: "",
  });

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchPayrollRuns = async () => {
    try {
      setLoading(true);
      const response = await API.get("/payroll-runs", config);
      setPayrollRuns(response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load payroll runs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayrollRuns();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      periodStart: "",
      periodEnd: "",
      status: "DRAFT",
      processedBy: "",
      approvedAt: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.periodEnd < formData.periodStart) {
      setError("Period End must be after Period Start.");
      return;
    }

    const payload = {
      periodStart: formData.periodStart,
      periodEnd: formData.periodEnd,
      status: formData.status,
      processedBy: formData.processedBy
        ? Number(formData.processedBy)
        : null,
      approvedAt: formData.approvedAt
        ? formData.approvedAt
        : null,
    };

    // DEBUG: Check payload and token
    console.log("Payroll Payload:", payload);
    console.log("Auth Token Exists:", !!token);

    try {
      if (editingId) {
        await API.put(`/payroll-runs/${editingId}`, payload, config);
        setSuccess("Payroll Run updated successfully!");
      } else {
        await API.post("/payroll-runs", payload, config);
        setSuccess("Payroll Run created successfully!");
      }

      resetForm();
      fetchPayrollRuns();
    } catch (err) {
      console.error("Payroll Save Error:", err.response || err);
      setError(
        err.response?.data?.message ||
        "Unable to save Payroll Run. Please check the details."
      );
    }
  };

  const handleEdit = (run) => {
    setFormData({
      periodStart: run.periodStart || "",
      periodEnd: run.periodEnd || "",
      status: run.status || "DRAFT",
      processedBy: run.processedBy ?? "",
      approvedAt: run.approvedAt
        ? run.approvedAt.slice(0, 16)
        : "",
    });

    setEditingId(run.payrollRunId);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this Payroll Run?")) {
      return;
    }

    try {
      await API.delete(`/payroll-runs/${id}`, config);
      setSuccess("Payroll Run deleted successfully!");
      setError("");
      fetchPayrollRuns();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete Payroll Run."
      );
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "APPROVED":
      case "PROCESSED":
        return "present";
      case "CANCELLED":
        return "absent";
      default:
        return "late";
    }
  };

  return (
    <div className="employee-page">
      <div className="employee-header">
        <div>
          <div className="employee-breadcrumb">Dashboard / Payroll</div>
          <h1>Payroll Management</h1>
          <p>Manage payroll periods and payroll runs.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
            setError("");
            setSuccess("");
          }}
        >
          + Create Payroll Run
        </button>
      </div>

      {success && <div className="employee-success">{success}</div>}
      {error && <div className="employee-error">{error}</div>}

      <div className="employee-summary">
        <div>
          <div className="employee-summary-icon">₹</div>
          <h2>{payrollRuns.length}</h2>
          <p>Total Payroll Runs</p>
        </div>
      </div>

      {showForm && (
        <div className="employee-form-card">
          <div className="employee-form-heading">
            <h2>{editingId ? "Update Payroll Run" : "Create Payroll Run"}</h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="employee-form-grid">
              <div className="employee-field">
                <label>Period Start *</label>
                <input
                  type="date"
                  name="periodStart"
                  value={formData.periodStart}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="employee-field">
                <label>Period End *</label>
                <input
                  type="date"
                  name="periodEnd"
                  value={formData.periodEnd}
                  onChange={handleChange}
                  min={formData.periodStart || undefined}
                  required
                />
              </div>

              <div className="employee-field">
                <label>Payroll Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="DRAFT">DRAFT</option>
                  <option value="PROCESSED">PROCESSED</option>
                  <option value="APPROVED">APPROVED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div className="employee-field">
                <label>Processed By (User ID)</label>
                <input
                  type="number"
                  name="processedBy"
                  value={formData.processedBy}
                  onChange={handleChange}
                  placeholder="Enter User ID"
                  min="1"
                />
              </div>

              <div className="employee-field">
                <label>Approved At</label>
                <input
                  type="datetime-local"
                  name="approvedAt"
                  value={formData.approvedAt}
                  onChange={handleChange}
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
                {editingId ? "Update Payroll" : "Save Payroll"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="employee-table-card">
        <div className="employee-table-heading">
          <div>
            <h2>Payroll Run Records</h2>
            <p>View and manage all payroll periods.</p>
          </div>

          <button className="refresh-employee-btn" onClick={fetchPayrollRuns}>
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <div className="employee-loading">Loading Payroll Runs...</div>
        ) : (
          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Period Start</th>
                  <th>Period End</th>
                  <th>Status</th>
                  <th>Processed By</th>
                  <th>Approved At</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {payrollRuns.length > 0 ? (
                  payrollRuns.map((run) => (
                    <tr key={run.payrollRunId}>
                      <td>#{run.payrollRunId}</td>
                      <td>{run.periodStart}</td>
                      <td>{run.periodEnd}</td>
                      <td>
                        <span className={`attendance-status ${getStatusClass(run.status)}`}>
                          {run.status}
                        </span>
                      </td>
                      <td>{run.processedBy ?? "-"}</td>
                      <td>
                        {run.approvedAt
                          ? run.approvedAt.replace("T", " ")
                          : "-"}
                      </td>
                      <td>
                        <div className="attendance-actions">
                          <button
                            className="attendance-edit-btn"
                            onClick={() => handleEdit(run)}
                          >
                            Edit
                          </button>

                          <button
                            className="attendance-delete-btn"
                            onClick={() => handleDelete(run.payrollRunId)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="employee-empty">
                      No Payroll Runs Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Payroll;

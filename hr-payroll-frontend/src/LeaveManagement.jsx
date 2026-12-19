
import { useEffect, useState } from "react";
import API from "./api";

function LeaveManagement() {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("userId");

  const [formData, setFormData] = useState({
    employeeId: "",
    leaveTypeId: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const [adminRemarks, setAdminRemarks] = useState({});

  const headers = {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  };

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [leaveResponse, employeeResponse] = await Promise.all([
        API.get("/leave-requests", { headers }),
        API.get("/employees", { headers }),
      ]);

      setLeaves(leaveResponse.data);
      setEmployees(employeeResponse.data);
    } catch (err) {
      console.error("Leave Fetch Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load leave requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      employeeId: "",
      leaveTypeId: "",
      startDate: "",
      endDate: "",
      reason: "",
    });

    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.endDate < formData.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    const payload = {
      employee: {
        employeeId: Number(formData.employeeId),
      },
      leaveTypeId: formData.leaveTypeId
        ? Number(formData.leaveTypeId)
        : null,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
      status: editingId
        ? leaves.find((leave) => leave.leaveId === editingId)?.status
        : "PENDING_HR",
    };

    try {
      if (editingId) {
        await API.put(
          `/leave-requests/${editingId}`,
          payload,
          { headers }
        );

        setSuccess("Leave request updated successfully!");
      } else {
        await API.post("/leave-requests", payload, { headers });

        setSuccess("Leave request created successfully!");
      }

      resetForm();
      await fetchData();
    } catch (err) {
      console.error("Leave Save Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to save leave request."
      );
    }
  };

  const handleEdit = (leave) => {
    setFormData({
      employeeId: leave.employee?.employeeId || "",
      leaveTypeId: leave.leaveTypeId || "",
      startDate: leave.startDate || "",
      endDate: leave.endDate || "",
      reason: leave.reason || "",
    });

    setEditingId(leave.leaveId);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this leave request?")) {
      return;
    }

    try {
      await API.delete(`/leave-requests/${id}`, { headers });
      setSuccess("Leave request deleted successfully!");
      await fetchData();
    } catch (err) {
      console.error("Leave Delete Error:", err);
      setError("Unable to delete leave request.");
    }
  };

  const handleHRReview = async (id) => {
    try {
      await API.put(
        `/leave-requests/${id}/hr-review`,
        {},
        { headers }
      );

      setSuccess("HR review completed successfully!");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to complete HR review."
      );
    }
  };

  const handleAdminDecision = async (id, decision) => {
    if (!userId) {
      setError("Admin user ID not found. Please login again.");
      return;
    }

    const remarks = adminRemarks[id] || "";

    try {
      await API.put(
        `/leave-requests/${id}/admin-${decision}`,
        {},
        {
          headers,
          params: {
            adminId: userId,
            remarks,
          },
        }
      );

      setSuccess(
        decision === "approve"
          ? "Leave request approved successfully!"
          : "Leave request rejected successfully!"
      );

      await fetchData();
    } catch (err) {
      console.error("Admin Decision Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to process admin decision."
      );
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "present";
      case "REJECTED":
        return "absent";
      case "PENDING_HR":
        return "late";
      case "PENDING_ADMIN":
        return "half-day";
      default:
        return "";
    }
  };

  const getEmployeeName = (employee) => {
    if (!employee) return "Unknown";

    return `${employee.firstName || ""} ${
      employee.lastName || ""
    }`.trim() || `Employee #${employee.employeeId}`;
  };

  return (
    <div className="employee-page">
      <div className="employee-header">
        <div>
          <h1>Leave Management</h1>
          <p className="employee-breadcrumb">
            Dashboard / Leave Management
          </p>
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
          + Add Leave Request
        </button>
      </div>

      <div className="employee-summary">
        <div className="employee-summary-icon">▤</div>
        <div>
          <h3>{leaves.length}</h3>
          <p>Total Leave Requests</p>
        </div>
      </div>

      {success && (
        <div className="employee-success">{success}</div>
      )}

      {error && (
        <div className="employee-error">{error}</div>
      )}

      {showForm && (
        <div className="employee-form-card">
          <div className="employee-form-heading">
            <h2>
              {editingId ? "Edit Leave Request" : "New Leave Request"}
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
                  disabled={!!editingId}
                >
                  <option value="">Select Employee</option>
                  {employees.map((employee) => (
                    <option
                      key={employee.employeeId}
                      value={employee.employeeId}
                    >
                      {getEmployeeName(employee)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="employee-field">
                <label>Leave Type ID</label>
                <input
                  type="number"
                  name="leaveTypeId"
                  value={formData.leaveTypeId}
                  onChange={handleChange}
                  placeholder="Enter leave type ID"
                  min="1"
                />
              </div>

              <div className="employee-field">
                <label>Start Date *</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="employee-field">
                <label>End Date *</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleChange}
                  min={formData.startDate || undefined}
                  required
                />
              </div>

              <div className="employee-field">
                <label>Reason *</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Enter leave reason"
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

              <button
                type="submit"
                className="save-employee-btn"
              >
                {editingId ? "Update Leave" : "Save Leave"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="employee-table-card">
        <div className="employee-table-heading">
          <h2>Leave Requests</h2>

          <button
            className="refresh-employee-btn"
            onClick={fetchData}
          >
            ↻ Refresh
          </button>
        </div>

        {loading ? (
          <p className="employee-loading">Loading leave requests...</p>
        ) : (
          <div className="employee-table-wrapper">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="employee-empty">
                      No leave requests found.
                    </td>
                  </tr>
                ) : (
                  leaves.map((leave) => (
                    <tr key={leave.leaveId}>
                      <td>{leave.leaveId}</td>

                      <td className="employee-name-cell">
                        {getEmployeeName(leave.employee)}
                      </td>

                      <td>{leave.leaveTypeId || "-"}</td>
                      <td>{leave.startDate}</td>
                      <td>{leave.endDate}</td>
                      <td>{leave.reason}</td>

                      <td>
                        <span
                          className={`attendance-status ${getStatusClass(
                            leave.status
                          )}`}
                        >
                          {leave.status}
                        </span>
                      </td>

                      <td>
                        <div className="attendance-actions">
                          {leave.status !== "APPROVED" &&
                            leave.status !== "REJECTED" && (
                              <button
                                className="attendance-edit-btn"
                                onClick={() => handleEdit(leave)}
                              >
                                Edit
                              </button>
                            )}

                          <button
                            className="attendance-delete-btn"
                            onClick={() => handleDelete(leave.leaveId)}
                          >
                            Delete
                          </button>

                          {role === "HR" &&
                            leave.status === "PENDING_HR" && (
                              <button
                                className="attendance-edit-btn"
                                onClick={() =>
                                  handleHRReview(leave.leaveId)
                                }
                              >
                                HR Review
                              </button>
                            )}

                          {role === "ADMIN" &&
                            leave.status === "PENDING_ADMIN" && (
                              <div className="leave-admin-actions">
                                <input
                                  type="text"
                                  placeholder="Admin remarks"
                                  value={
                                    adminRemarks[leave.leaveId] || ""
                                  }
                                  onChange={(e) =>
                                    setAdminRemarks({
                                      ...adminRemarks,
                                      [leave.leaveId]: e.target.value,
                                    })
                                  }
                                />

                                <button
                                  className="attendance-edit-btn"
                                  onClick={() =>
                                    handleAdminDecision(
                                      leave.leaveId,
                                      "approve"
                                    )
                                  }
                                >
                                  Approve
                                </button>

                                <button
                                  className="attendance-delete-btn"
                                  onClick={() =>
                                    handleAdminDecision(
                                      leave.leaveId,
                                      "reject"
                                    )
                                  }
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default LeaveManagement;

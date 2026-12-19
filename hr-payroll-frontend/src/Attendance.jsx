
import { useEffect, useState } from "react";
import API from "./api";

function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const initialForm = {
    employeeId: "",
    attendanceDate: new Date().toISOString().split("T")[0],
    checkIn: "09:00:00",
    checkOut: "18:00:00",
    status: "PRESENT",
    remarks: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem("token")}`,
  });

  const fetchAttendance = async () => {
    try {
      const response = await API.get("/attendance", {
        headers: getHeaders(),
      });
      setAttendance(response.data);
    } catch (err) {
      setError("Unable to load attendance records.");
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await API.get("/employees", {
        headers: getHeaders(),
      });
      setEmployees(response.data);
    } catch (err) {
      setError("Unable to load employees.");
    }
  };

  useEffect(() => {
    fetchAttendance();
    fetchEmployees();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const requestData = {
      employee: {
        employeeId: Number(formData.employeeId),
      },
      attendanceDate: formData.attendanceDate,
      checkIn: formData.checkIn || null,
      checkOut: formData.checkOut || null,
      status: formData.status,
      remarks: formData.remarks,
    };

    try {
      if (editingId) {
        await API.put(`/attendance/${editingId}`, requestData, {
          headers: getHeaders(),
        });
        setSuccess("Attendance updated successfully!");
      } else {
        await API.post("/attendance", requestData, {
          headers: getHeaders(),
        });
        setSuccess("Attendance added successfully!");
      }

      resetForm();
      await fetchAttendance();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save attendance. Please check the details."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record) => {
    setFormData({
      employeeId: record.employee?.employeeId || "",
      attendanceDate: record.attendanceDate || "",
      checkIn: record.checkIn || "",
      checkOut: record.checkOut || "",
      status: record.status || "PRESENT",
      remarks: record.remarks || "",
    });

    setEditingId(record.attendanceId);
    setShowForm(true);
    setError("");
    setSuccess("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this attendance record?")) {
      return;
    }

    try {
      await API.delete(`/attendance/${id}`, {
        headers: getHeaders(),
      });

      setSuccess("Attendance deleted successfully!");
      setError("");
      await fetchAttendance();
    } catch (err) {
      setError("Failed to delete attendance.");
    }
  };

  const getEmployeeName = (record) => {
    const employee = record.employee;

    if (!employee) return "Unknown Employee";

    return (
      employee.fullName ||
      `${employee.firstName || ""} ${employee.lastName || ""}`.trim() ||
      "Unknown Employee"
    );
  };

  const getStatusClass = (status) => {
    switch (status?.toUpperCase()) {
      case "PRESENT":
        return "present";
      case "ABSENT":
        return "absent";
      case "HALF_DAY":
        return "half-day";
      case "LATE":
        return "late";
      default:
        return "present";
    }
  };

  return (
    <div className="employee-page">
      <div className="employee-header">
        <div>
          <div className="employee-breadcrumb">
            Management / Attendance
          </div>
          <h1>Attendance Management</h1>
          <p>Track and manage employee attendance records.</p>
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
          + Add Attendance
        </button>
      </div>

      <div className="employee-summary">
        <div className="employee-summary-icon">📅</div>
        <div>
          <h2>{attendance.length}</h2>
          <p>Total Attendance Records</p>
        </div>
      </div>

      {success && <div className="employee-success">{success}</div>}
      {error && <div className="employee-error">{error}</div>}

      {showForm && (
        <div className="employee-form-card">
          <div className="employee-form-heading">
            <h2>
              {editingId ? "Update Attendance" : "Add New Attendance"}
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
                      {employee.fullName ||
                        `${employee.firstName || ""} ${employee.lastName || ""}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="employee-field">
                <label>Attendance Date *</label>
                <input
                  type="date"
                  name="attendanceDate"
                  value={formData.attendanceDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="employee-field">
                <label>Check In</label>
                <input
                  type="time"
                  name="checkIn"
                  value={formData.checkIn.slice(0, 5)}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      checkIn: e.target.value
                        ? `${e.target.value}:00`
                        : "",
                    })
                  }
                />
              </div>

              <div className="employee-field">
                <label>Check Out</label>
                <input
                  type="time"
                  name="checkOut"
                  value={formData.checkOut.slice(0, 5)}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      checkOut: e.target.value
                        ? `${e.target.value}:00`
                        : "",
                    })
                  }
                />
              </div>

              <div className="employee-field">
                <label>Attendance Status *</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  required
                >
                  <option value="PRESENT">Present</option>
                  <option value="ABSENT">Absent</option>
                  <option value="HALF_DAY">Half Day</option>
                  <option value="LATE">Late</option>
                </select>
              </div>

              <div className="employee-field">
                <label>Remarks</label>
                <input
                  type="text"
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Enter remarks"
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
                disabled={loading}
              >
                {loading
                  ? "Saving..."
                  : editingId
                  ? "Update Attendance"
                  : "Save Attendance"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="employee-table-card">
        <div className="employee-table-heading">
          <div>
            <h2>Attendance Records</h2>
            <p>Employee attendance details</p>
          </div>

          <button
            className="refresh-employee-btn"
            onClick={fetchAttendance}
          >
            ↻ Refresh
          </button>
        </div>

        <div className="employee-table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Employee</th>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {attendance.length > 0 ? (
                attendance.map((record) => (
                  <tr key={record.attendanceId}>
                    <td>#{record.attendanceId}</td>

                    <td>
                      <div className="employee-name-cell">
                        <div className="employee-table-avatar">👤</div>
                        <strong>{getEmployeeName(record)}</strong>
                      </div>
                    </td>

                    <td>{record.attendanceDate || "—"}</td>
                    <td>{record.checkIn || "—"}</td>
                    <td>{record.checkOut || "—"}</td>

                    <td>
                      <span
                        className={`attendance-status ${getStatusClass(
                          record.status
                        )}`}
                      >
                        {record.status || "—"}
                      </span>
                    </td>

                    <td>{record.remarks || "—"}</td>

                    <td>
                      <div className="attendance-actions">
                        <button
                          className="attendance-edit-btn"
                          onClick={() => handleEdit(record)}
                        >
                          Edit
                        </button>

                        <button
                          className="attendance-delete-btn"
                          onClick={() => handleDelete(record.attendanceId)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="employee-empty">
                    No attendance records found.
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

export default Attendance;

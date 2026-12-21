
import { useEffect, useState } from "react";
import API from "./api";

function Holidays() {
  const [holidays, setHolidays] = useState([]);
  const [formData, setFormData] = useState({
    holidayName: "",
    holidayDate: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getConfig = () => {
    const token = localStorage.getItem("token");

    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  const getErrorMessage = (err) => {
    const data = err.response?.data;

    if (typeof data === "string") return data;
    if (data?.message) return data.message;

    return err.message || "Something went wrong";
  };

  const fetchHolidays = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/holidays", getConfig());

      setHolidays(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(getErrorMessage(err));
      console.error("Holiday Fetch Error:", err.response || err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData({
      holidayName: "",
      holidayDate: "",
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!formData.holidayName.trim() || !formData.holidayDate) {
      setError("Please enter Holiday Name and Holiday Date");
      return;
    }

    const payload = {
      holidayName: formData.holidayName.trim(),
      holidayDate: formData.holidayDate,
    };

    try {
      setSaving(true);

      if (editingId !== null) {
        await API.put(
          `/holidays/${editingId}`,
          payload,
          getConfig()
        );

        setMessage("Holiday updated successfully!");
      } else {
        await API.post("/holidays", payload, getConfig());

        setMessage("Holiday added successfully!");
      }

      resetForm();
      await fetchHolidays();
    } catch (err) {
      setError(getErrorMessage(err));
      console.error("Holiday Save Error:", err.response || err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (holiday) => {
    setEditingId(holiday.holidayId);

    setFormData({
      holidayName: holiday.holidayName || "",
      holidayDate: holiday.holidayDate || "",
    });

    setError("");
    setMessage("");
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this holiday?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setMessage("");

      await API.delete(`/holidays/${id}`, getConfig());

      setMessage("Holiday deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await fetchHolidays();
    } catch (err) {
      setError(getErrorMessage(err));
      console.error("Holiday Delete Error:", err.response || err);
    }
  };

  const cardStyle = {
    background: "#ffffff",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 3px 14px rgba(0,0,0,0.06)",
    marginBottom: "22px",
  };

  const buttonStyle = {
    padding: "9px 15px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    color: "#ffffff",
    background: "#5145cd",
    margin: "3px",
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #ddd",
    borderRadius: "7px",
    outline: "none",
    fontSize: "14px",
  };

  const cellStyle = {
    padding: "13px",
    borderBottom: "1px solid #eee",
    textAlign: "left",
  };

  return (
    <div style={{ padding: "10px", color: "#20243a" }}>
      <div style={{ marginBottom: "22px" }}>
        <h2>Holiday Management</h2>
        <p style={{ color: "#777", marginTop: "6px" }}>
          Add and manage company holidays.
        </p>
      </div>

      {error && (
        <div style={{
          background: "#fee2e2",
          color: "#b91c1c",
          padding: "12px",
          borderRadius: "7px",
          marginBottom: "15px",
        }}>
          {error}
        </div>
      )}

      {message && (
        <div style={{
          background: "#dcfce7",
          color: "#166534",
          padding: "12px",
          borderRadius: "7px",
          marginBottom: "15px",
        }}>
          {message}
        </div>
      )}

      <div style={cardStyle}>
        <h3 style={{ marginBottom: "18px" }}>
          {editingId !== null ? "Update Holiday" : "Add New Holiday"}
        </h3>

        <form onSubmit={handleSubmit}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
          }}>
            <div>
              <label style={{
                display: "block",
                marginBottom: "8px",
              }}>
                Holiday Name
              </label>

              <input
                type="text"
                name="holidayName"
                placeholder="Enter holiday name"
                value={formData.holidayName}
                onChange={handleChange}
                style={inputStyle}
                required
              />
            </div>

            <div>
              <label style={{
                display: "block",
                marginBottom: "8px",
              }}>
                Holiday Date
              </label>

              <input
                type="date"
                name="holidayDate"
                value={formData.holidayDate}
                onChange={handleChange}
                style={inputStyle}
                required
              />
            </div>
          </div>

          <div style={{ marginTop: "18px" }}>
            <button
              type="submit"
              disabled={saving}
              style={{
                ...buttonStyle,
                opacity: saving ? 0.6 : 1,
              }}
            >
              {saving
                ? "Saving..."
                : editingId !== null
                ? "Update Holiday"
                : "Add Holiday"}
            </button>

            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                style={{
                  ...buttonStyle,
                  background: "#64748b",
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div style={cardStyle}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "18px",
        }}>
          <h3>All Holidays ({holidays.length})</h3>

          <button
            onClick={fetchHolidays}
            style={buttonStyle}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading Holidays...</p>
        ) : holidays.length === 0 ? (
          <p>No Holidays Found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "600px",
            }}>
              <thead>
                <tr style={{ background: "#f3f4f8" }}>
                  {[
                    "Holiday ID",
                    "Holiday Name",
                    "Holiday Date",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        ...cellStyle,
                        fontWeight: "600",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {holidays.map((holiday) => (
                  <tr key={holiday.holidayId}>
                    <td style={cellStyle}>
                      {holiday.holidayId}
                    </td>

                    <td style={cellStyle}>
                      {holiday.holidayName}
                    </td>

                    <td style={cellStyle}>
                      {holiday.holidayDate
                        ? new Date(
                            `${holiday.holidayDate}T00:00:00`
                          ).toLocaleDateString()
                        : "-"}
                    </td>

                    <td style={cellStyle}>
                      <button
                        onClick={() => handleEdit(holiday)}
                        style={{
                          ...buttonStyle,
                          background: "#2563eb",
                        }}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() =>
                          handleDelete(holiday.holidayId)
                        }
                        style={{
                          ...buttonStyle,
                          background: "#dc2626",
                        }}
                      >
                        Delete
                      </button>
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

export default Holidays;

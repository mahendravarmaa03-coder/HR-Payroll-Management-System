
import { useEffect, useState } from "react";
import API from "./api";

function Payslips() {
  const [payslips, setPayslips] = useState([]);
  const [payrollItems, setPayrollItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState("");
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

  const getError = (err) => {
    return (
      err.response?.data?.message ||
      err.response?.data ||
      err.message ||
      "Something went wrong"
    );
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const config = getConfig();

      const [payslipResponse, itemResponse] = await Promise.all([
        API.get("/payslips", config),
        API.get("/payroll-items", config),
      ]);

      setPayslips(
        Array.isArray(payslipResponse.data)
          ? payslipResponse.data
          : []
      );

      setPayrollItems(
        Array.isArray(itemResponse.data)
          ? itemResponse.data
          : []
      );
    } catch (err) {
      setError(getError(err));
      console.error("Payslip Load Error:", err.response || err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const usedPayrollItemIds = new Set(
    payslips
      .map((p) => p.payrollItem?.payrollItemId)
      .filter((id) => id != null)
  );

  const availableItems = payrollItems.filter(
    (item) => !usedPayrollItemIds.has(item.payrollItemId)
  );

  const getEmployeeName = (item) => {
    const employee = item?.employee || {};

    return (
      employee.fullName ||
      `${employee.firstName || ""} ${employee.lastName || ""}`.trim() ||
      employee.employeeCode ||
      "Employee"
    );
  };

  const createPayslip = async (e) => {
    e.preventDefault();

    if (!selectedItem) {
      setError("Please select a Payroll Item");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        payrollItem: {
          payrollItemId: Number(selectedItem),
        },
      };

      await API.post("/payslips", payload, getConfig());

      setMessage("Payslip created successfully!");
      setSelectedItem("");

      await loadData();
    } catch (err) {
      setError(getError(err));
      console.error("Payslip Create Error:", err.response || err);
    } finally {
      setSaving(false);
    }
  };

  const generatePdf = async (id) => {
    try {
      setError("");
      setMessage("");

      await API.post(
        `/payslips/${id}/generate-pdf`,
        {},
        getConfig()
      );

      setMessage("Payslip PDF generated successfully!");
      await loadData();
    } catch (err) {
      setError(getError(err));
      console.error("PDF Generate Error:", err.response || err);
    }
  };

  const downloadPdf = async (id) => {
    try {
      setError("");

      const response = await API.get(
        `/payslips/${id}/download`,
        {
          ...getConfig(),
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `Payslip_${id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Unable to download Payslip PDF");
      console.error("PDF Download Error:", err);
    }
  };

  const deletePayslip = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payslip?")) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await API.delete(`/payslips/${id}`, getConfig());

      setMessage("Payslip deleted successfully!");
      await loadData();
    } catch (err) {
      setError(getError(err));
      console.error("Payslip Delete Error:", err.response || err);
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
    padding: "9px 14px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    color: "#ffffff",
    background: "#5145cd",
    margin: "3px",
  };

  return (
    <div style={{ padding: "10px", color: "#20243a" }}>
      <div style={{ marginBottom: "22px" }}>
        <h2>Payslip Management</h2>
        <p style={{ color: "#777", marginTop: "6px" }}>
          Create, generate and download employee salary payslips.
        </p>
      </div>

      {error && (
        <div style={{
          background: "#fee2e2",
          color: "#b91c1c",
          padding: "12px",
          borderRadius: "7px",
          marginBottom: "15px"
        }}>
          {typeof error === "string" ? error : "Request failed"}
        </div>
      )}

      {message && (
        <div style={{
          background: "#dcfce7",
          color: "#166534",
          padding: "12px",
          borderRadius: "7px",
          marginBottom: "15px"
        }}>
          {message}
        </div>
      )}

      <div style={cardStyle}>
        <h3 style={{ marginBottom: "18px" }}>Create Payslip</h3>

        <form onSubmit={createPayslip}>
          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", marginBottom: "8px" }}>
              Select Payroll Item
            </label>

            <select
              value={selectedItem}
              onChange={(e) => setSelectedItem(e.target.value)}
              required
              style={{
                width: "100%",
                padding: "12px",
                border: "1px solid #ddd",
                borderRadius: "7px",
              }}
            >
              <option value="">Select Payroll Item</option>

              {availableItems.map((item) => (
                <option
                  key={item.payrollItemId}
                  value={item.payrollItemId}
                >
                  ID: {item.payrollItemId} - {getEmployeeName(item)}
                  {" - Net Salary: Rs. "}
                  {item.netSalary}
                </option>
              ))}
            </select>
          </div>

          {availableItems.length === 0 && (
            <p style={{ color: "#b45309", marginBottom: "12px" }}>
              No unused Payroll Items available for creating a payslip.
            </p>
          )}

          <button
            type="submit"
            disabled={saving || !selectedItem}
            style={{
              ...buttonStyle,
              opacity: saving || !selectedItem ? 0.6 : 1,
            }}
          >
            {saving ? "Creating..." : "Create Payslip"}
          </button>
        </form>
      </div>

      <div style={cardStyle}>
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "18px",
        }}>
          <h3>All Payslips</h3>

          <button onClick={loadData} style={buttonStyle}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading Payslips...</p>
        ) : payslips.length === 0 ? (
          <p>No Payslips Found.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "750px",
            }}>
              <thead>
                <tr style={{ background: "#f3f4f8" }}>
                  {[
                    "Payslip ID",
                    "Payroll Item",
                    "Employee",
                    "Net Salary",
                    "Generated At",
                    "Actions",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "13px",
                        textAlign: "left",
                        borderBottom: "1px solid #ddd",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {payslips.map((payslip) => {
                  const item = payslip.payrollItem;

                  return (
                    <tr key={payslip.payslipId}>
                      <td style={cellStyle}>
                        {payslip.payslipId}
                      </td>

                      <td style={cellStyle}>
                        {item?.payrollItemId ?? "-"}
                      </td>

                      <td style={cellStyle}>
                        {getEmployeeName(item)}
                      </td>

                      <td style={cellStyle}>
                        Rs. {item?.netSalary ?? "-"}
                      </td>

                      <td style={cellStyle}>
                        {payslip.generatedAt
                          ? new Date(payslip.generatedAt).toLocaleString()
                          : "-"}
                      </td>

                      <td style={cellStyle}>
                        {payslip.documentPath ? (
                          <button
                            onClick={() => downloadPdf(payslip.payslipId)}
                            style={{ ...buttonStyle, background: "#16a34a" }}
                          >
                            Download PDF
                          </button>
                        ) : (
                          <button
                            onClick={() => generatePdf(payslip.payslipId)}
                            style={{ ...buttonStyle, background: "#2563eb" }}
                          >
                            Generate PDF
                          </button>
                        )}

                        <button
                          onClick={() => deletePayslip(payslip.payslipId)}
                          style={{ ...buttonStyle, background: "#dc2626" }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const cellStyle = {
  padding: "13px",
  borderBottom: "1px solid #eee",
  textAlign: "left",
};

export default Payslips;


import { useEffect, useState } from "react";
import API from "./api";

function PayrollItems() {
  const [items, setItems] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [payrollRuns, setPayrollRuns] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filterRun, setFilterRun] = useState("");

  const [formData, setFormData] = useState({
    payrollRunId: "",
    employeeId: "",
    basicSalary: "",
    allowances: "0",
    deductions: "0",
  });

  const token = localStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const fetchData = async () => {
    try {
      setLoading(true);

      const [itemResponse, employeeResponse, runResponse] =
        await Promise.all([
          API.get("/payroll-items", config),
          API.get("/employees", config),
          API.get("/payroll-runs", config),
        ]);

      setItems(itemResponse.data);
      setEmployees(employeeResponse.data);
      setPayrollRuns(runResponse.data);

      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load Payroll Items."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "employeeId") {
      const selectedEmployee = employees.find(
        (emp) => String(emp.employeeId) === value
      );

      if (selectedEmployee) {
        setFormData((prev) => ({
          ...prev,
          employeeId: value,
          basicSalary: selectedEmployee.basicSalary ?? "",
        }));
      }
    }
  };

  const resetForm = () => {
    setFormData({
      payrollRunId: "",
      employeeId: "",
      basicSalary: "",
      allowances: "0",
      deductions: "0",
    });

    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.payrollRunId ||
      !formData.employeeId ||
      !formData.basicSalary
    ) {
      setError("Please fill all required fields.");
      return;
    }

    const basic = Number(formData.basicSalary);
    const allowances = Number(formData.allowances || 0);
    const deductions = Number(formData.deductions || 0);

    if (basic <= 0 || allowances < 0 || deductions < 0) {
      setError("Enter valid salary amounts.");
      return;
    }

    if (deductions > basic + allowances) {
      setError("Deductions cannot exceed Gross Salary.");
      return;
    }

    const payload = {
      payrollRun: {
        payrollRunId: Number(formData.payrollRunId),
      },
      employee: {
        employeeId: Number(formData.employeeId),
      },
      basicSalary: basic,
      allowances: allowances,
      deductions: deductions,
    };

    try {
      await API.post("/payroll-items", payload, config);

      setSuccess("Payroll Item created successfully!");

      resetForm();
      fetchData();
    } catch (err) {
      console.error("Payroll Item Error:", err.response || err);

      setError(
        err.response?.data?.message ||
        "Unable to create Payroll Item."
      );
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this Payroll Item?")) {
      return;
    }

    try {
      await API.delete(`/payroll-items/${id}`, config);

      setSuccess("Payroll Item deleted successfully!");
      setError("");

      fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete Payroll Item."
      );
    }
  };

  const filteredItems = filterRun
    ? items.filter(
        (item) =>
          String(item.payrollRun?.payrollRunId) === String(filterRun)
      )
    : items;

  const getEmployeeName = (employee) => {
    if (!employee) return "-";

    return `${employee.firstName || ""} ${employee.lastName || ""}`.trim()
      || employee.employeeCode
      || `Employee #${employee.employeeId}`;
  };

  return (
    <div className="employee-page">

      <div className="employee-header">
        <div>
          <div className="employee-breadcrumb">
            Dashboard / Payroll Items
          </div>
          <h1>Payroll Items</h1>
          <p>Manage employee salary details and payroll calculations.</p>
        </div>

        <button
          className="add-employee-btn"
          onClick={() => {
            setShowForm(true);
            setError("");
            setSuccess("");
          }}
        >
          + Add Payroll Item
        </button>
      </div>

      {success && (
        <div className="employee-success">{success}</div>
      )}

      {error && (
        <div className="employee-error">{error}</div>
      )}

      <div className="employee-summary">
        <div>
          <div className="employee-summary-icon">₹</div>
          <h2>{items.length}</h2>
          <p>Total Payroll Items</p>
        </div>
      </div>

      {showForm && (
        <div className="employee-form-card">

          <div className="employee-form-heading">
            <h2>Create Payroll Item</h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="employee-form-grid">

              <div className="employee-field">
                <label>Payroll Run *</label>

                <select
                  name="payrollRunId"
                  value={formData.payrollRunId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Payroll Run</option>

                  {payrollRuns.map((run) => (
                    <option
                      key={run.payrollRunId}
                      value={run.payrollRunId}
                    >
                      Run #{run.payrollRunId} - {run.periodStart} to {run.periodEnd}
                    </option>
                  ))}
                </select>
              </div>

              <div className="employee-field">
                <label>Employee *</label>

                <select
                  name="employeeId"
                  value={formData.employeeId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Employee</option>

                  {employees.map((emp) => (
                    <option
                      key={emp.employeeId}
                      value={emp.employeeId}
                    >
                      {getEmployeeName(emp)} (ID: {emp.employeeId})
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
                  placeholder="Enter Basic Salary"
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="employee-field">
                <label>Allowances</label>

                <input
                  type="number"
                  name="allowances"
                  value={formData.allowances}
                  onChange={handleChange}
                  placeholder="Enter Allowances"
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
                  placeholder="Enter Deductions"
                  min="0"
                  step="0.01"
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
                Save Payroll Item
              </button>

            </div>
          </form>
        </div>
      )}

      <div className="employee-table-card">

        <div className="employee-table-heading">
          <div>
            <h2>Payroll Item Records</h2>
            <p>Employee-wise salary details.</p>
          </div>

          <button
            className="refresh-employee-btn"
            onClick={fetchData}
          >
            ↻ Refresh
          </button>
        </div>

        <div className="employee-field" style={{ margin: "15px 20px" }}>
          <label>Filter by Payroll Run</label>

          <select
            value={filterRun}
            onChange={(e) => setFilterRun(e.target.value)}
          >
            <option value="">All Payroll Runs</option>

            {payrollRuns.map((run) => (
              <option
                key={run.payrollRunId}
                value={run.payrollRunId}
              >
                Run #{run.payrollRunId}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="employee-loading">
            Loading Payroll Items...
          </div>
        ) : (
          <div className="employee-table-wrapper">

            <table className="employee-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Payroll Run</th>
                  <th>Employee</th>
                  <th>Basic Salary</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th>Gross Salary</th>
                  <th>Net Salary</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <tr key={item.payrollItemId}>
                      <td>#{item.payrollItemId}</td>

                      <td>
                        #{item.payrollRun?.payrollRunId ?? "-"}
                      </td>

                      <td>
                        {getEmployeeName(item.employee)}
                      </td>

                      <td>₹{item.basicSalary ?? 0}</td>
                      <td>₹{item.allowances ?? 0}</td>
                      <td>₹{item.deductions ?? 0}</td>
                      <td>₹{item.grossSalary ?? 0}</td>
                      <td>
                        <strong>₹{item.netSalary ?? 0}</strong>
                      </td>

                      <td>
                        <button
                          className="attendance-delete-btn"
                          onClick={() => handleDelete(item.payrollItemId)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" className="employee-empty">
                      No Payroll Items Found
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

export default PayrollItems;


import { useEffect, useState } from "react";
import API from "./api";

function Employee() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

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

        // Department relationship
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

  return (
    <div>
      <h2>Employee Management</h2>

      <button onClick={() => setShowForm(!showForm)}>
        {showForm ? "Close Form" : "Add New Employee"}
      </button>

      <button
        onClick={fetchEmployees}
        style={{ marginLeft: "10px" }}
      >
        Refresh Employees
      </button>

      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
          <h3>Add Employee Details</h3>

          <input
            name="employeeCode"
            placeholder="Employee Code"
            value={formData.employeeCode}
            onChange={handleChange}
            required
          />

          <input
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
            required
          />

          <input
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
          />

          <input
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            name="phone"
            placeholder="Phone"
            value={formData.phone}
            onChange={handleChange}
          />

          <select
            name="gender"
            value={formData.gender}
            onChange={handleChange}
          >
            <option value="">Select Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <label>Joining Date</label>
          <input
            name="joiningDate"
            type="date"
            value={formData.joiningDate}
            onChange={handleChange}
          />

          <input
            name="designation"
            placeholder="Designation"
            value={formData.designation}
            onChange={handleChange}
          />

          <input
            name="basicSalary"
            type="number"
            placeholder="Basic Salary"
            value={formData.basicSalary}
            onChange={handleChange}
            required
          />

          <input
            name="departmentId"
            type="number"
            placeholder="Department ID"
            value={formData.departmentId}
            onChange={handleChange}
            required
          />

          <button type="submit">Save Employee</button>
        </form>
      )}

      {loading && <p>Loading employees...</p>}

      {!loading && (
        <table style={{ width: "100%", marginTop: "20px" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Employee Code</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Designation</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((employee) => (
              <tr key={employee.employeeId}>
                <td>{employee.employeeId}</td>
                <td>{employee.employeeCode}</td>
                <td>{employee.fullName}</td>
                <td>{employee.email}</td>
                <td>{employee.phone}</td>
                <td>{employee.designation}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Employee;

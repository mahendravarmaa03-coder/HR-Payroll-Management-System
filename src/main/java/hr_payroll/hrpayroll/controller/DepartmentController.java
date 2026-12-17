package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.Department;
import hr_payroll.hrpayroll.service.DepartmentService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(DepartmentService departmentService) {
        this.departmentService = departmentService;
    }

    @PostMapping
    public Department createDepartment(@RequestBody Department department) {
        return departmentService.saveDepartment(department);
    }

    @GetMapping
    public List<Department> getAllDepartments() {
        return departmentService.getAllDepartments();
    }

    @GetMapping("/{id}")
    public Department getDepartmentById(@PathVariable Long id) {
        return departmentService.getDepartmentById(id);
    }
    @PutMapping("/{id}")
    public Department updateDepartment(
        @PathVariable Long id,
        @RequestBody Department department) {

    Department existingDepartment = departmentService.getDepartmentById(id);

    existingDepartment.setDepartmentName(department.getDepartmentName());
    existingDepartment.setDescription(department.getDescription());

    return departmentService.saveDepartment(existingDepartment);
}

    @DeleteMapping("/{id}")
    public String deleteDepartment(@PathVariable Long id) {
        departmentService.deleteDepartment(id);
        return "Department deleted successfully";
    }
}
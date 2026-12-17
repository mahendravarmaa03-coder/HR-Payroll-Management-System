
package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.SalaryStructure;
import hr_payroll.hrpayroll.service.SalaryStructureService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/salary-structures")
public class SalaryStructureController {

    private final SalaryStructureService salaryStructureService;

    public SalaryStructureController(SalaryStructureService salaryStructureService) {
        this.salaryStructureService = salaryStructureService;
    }

    // Create salary structure
    @PostMapping
    public SalaryStructure createSalaryStructure(
            @RequestBody SalaryStructure salaryStructure) {
        return salaryStructureService.saveSalaryStructure(salaryStructure);
    }

    // Get all salary structures
    @GetMapping
    public List<SalaryStructure> getAllSalaryStructures() {
        return salaryStructureService.getAllSalaryStructures();
    }

    // Get salary structure by ID
    @GetMapping("/{id}")
    public SalaryStructure getSalaryStructureById(@PathVariable Long id) {
        return salaryStructureService.getSalaryStructureById(id);
    }

    // Update salary structure
    @PutMapping("/{id}")
    public SalaryStructure updateSalaryStructure(
            @PathVariable Long id,
            @RequestBody SalaryStructure salaryStructure) {

        SalaryStructure existing =
                salaryStructureService.getSalaryStructureById(id);

        existing.setEmployee(salaryStructure.getEmployee());
        existing.setBasicSalary(salaryStructure.getBasicSalary());
        existing.setHra(salaryStructure.getHra());
        existing.setOtherAllowances(salaryStructure.getOtherAllowances());
        existing.setOtherDeductions(salaryStructure.getOtherDeductions());
        existing.setEffectiveFrom(salaryStructure.getEffectiveFrom());
        existing.setEffectiveTo(salaryStructure.getEffectiveTo());

        return salaryStructureService.saveSalaryStructure(existing);
    }

    // Delete salary structure
    @DeleteMapping("/{id}")
    public String deleteSalaryStructure(@PathVariable Long id) {
        salaryStructureService.deleteSalaryStructure(id);
        return "Salary structure deleted successfully";
    }
}


package hr_payroll.hrpayroll.service;

import hr_payroll.hrpayroll.entity.SalaryStructure;
import hr_payroll.hrpayroll.repository.SalaryStructureRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SalaryStructureService {

    private final SalaryStructureRepository salaryStructureRepository;

    public SalaryStructureService(SalaryStructureRepository salaryStructureRepository) {
        this.salaryStructureRepository = salaryStructureRepository;
    }

    // Create salary structure
    public SalaryStructure saveSalaryStructure(SalaryStructure salaryStructure) {
        return salaryStructureRepository.save(salaryStructure);
    }

    // Get all salary structures
    public List<SalaryStructure> getAllSalaryStructures() {
        return salaryStructureRepository.findAll();
    }

    // Get salary structure by ID
    public SalaryStructure getSalaryStructureById(Long id) {
        return salaryStructureRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Salary structure not found"));
    }

    // Delete salary structure
    public void deleteSalaryStructure(Long id) {
        salaryStructureRepository.deleteById(id);
    }
}


package hr_payroll.hrpayroll.service;

import hr_payroll.hrpayroll.entity.PayrollRun;
import hr_payroll.hrpayroll.repository.PayrollRunRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PayrollRunService {

    private final PayrollRunRepository payrollRunRepository;

    public PayrollRunService(PayrollRunRepository payrollRunRepository) {
        this.payrollRunRepository = payrollRunRepository;
    }

    // Create payroll run
    public PayrollRun savePayrollRun(PayrollRun payrollRun) {
        return payrollRunRepository.save(payrollRun);
    }

    // Get all payroll runs
    public List<PayrollRun> getAllPayrollRuns() {
        return payrollRunRepository.findAll();
    }

    // Get payroll run by ID
    public PayrollRun getPayrollRunById(Long id) {
        return payrollRunRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payroll run not found"));
    }

    // Delete payroll run
    public void deletePayrollRun(Long id) {
        payrollRunRepository.deleteById(id);
    }
}

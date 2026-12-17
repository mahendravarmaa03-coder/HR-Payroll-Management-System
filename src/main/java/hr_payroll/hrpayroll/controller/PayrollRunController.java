
package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.PayrollRun;
import hr_payroll.hrpayroll.service.PayrollRunService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/payroll-runs")
public class PayrollRunController {

    private final PayrollRunService payrollRunService;

    public PayrollRunController(PayrollRunService payrollRunService) {
        this.payrollRunService = payrollRunService;
    }

    // Create payroll run
    @PostMapping
    public PayrollRun createPayrollRun(@RequestBody PayrollRun payrollRun) {
        return payrollRunService.savePayrollRun(payrollRun);
    }

    // Get all payroll runs
    @GetMapping
    public List<PayrollRun> getAllPayrollRuns() {
        return payrollRunService.getAllPayrollRuns();
    }

    // Get payroll run by ID
    @GetMapping("/{id}")
    public PayrollRun getPayrollRunById(@PathVariable Long id) {
        return payrollRunService.getPayrollRunById(id);
    }

    // Update payroll run
    @PutMapping("/{id}")
    public PayrollRun updatePayrollRun(
            @PathVariable Long id,
            @RequestBody PayrollRun payrollRun) {

        PayrollRun existing = payrollRunService.getPayrollRunById(id);

        existing.setPeriodStart(payrollRun.getPeriodStart());
        existing.setPeriodEnd(payrollRun.getPeriodEnd());
        existing.setStatus(payrollRun.getStatus());
        existing.setProcessedBy(payrollRun.getProcessedBy());
        existing.setApprovedAt(payrollRun.getApprovedAt());

        return payrollRunService.savePayrollRun(existing);
    }

    // Delete payroll run
    @DeleteMapping("/{id}")
    public String deletePayrollRun(@PathVariable Long id) {
        payrollRunService.deletePayrollRun(id);
        return "Payroll run deleted successfully";
    }
}

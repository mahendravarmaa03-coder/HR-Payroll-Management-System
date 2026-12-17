
package hr_payroll.hrpayroll.service;

import hr_payroll.hrpayroll.entity.PayrollItem;
import hr_payroll.hrpayroll.repository.PayrollItemRepository;

import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
public class PayrollItemService {

    private final PayrollItemRepository payrollItemRepository;

    public PayrollItemService(PayrollItemRepository payrollItemRepository) {
        this.payrollItemRepository = payrollItemRepository;
    }

    // Create payroll item with salary calculation
    public PayrollItem createPayrollItem(PayrollItem payrollItem) {

        BigDecimal basic = payrollItem.getBasicSalary();
        BigDecimal allowances = payrollItem.getAllowances() == null
                ? BigDecimal.ZERO : payrollItem.getAllowances();

        BigDecimal deductions = payrollItem.getDeductions() == null
                ? BigDecimal.ZERO : payrollItem.getDeductions();

        BigDecimal gross = basic.add(allowances);
        BigDecimal net = gross.subtract(deductions);

        payrollItem.setAllowances(allowances);
        payrollItem.setDeductions(deductions);
        payrollItem.setGrossSalary(gross);
        payrollItem.setNetSalary(net);

        return payrollItemRepository.save(payrollItem);
    }

    // Get all payroll items
    public List<PayrollItem> getAllPayrollItems() {
        return payrollItemRepository.findAll();
    }

    // Get payroll item by ID
    public PayrollItem getPayrollItemById(Long id) {
        return payrollItemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payroll item not found"));
    }

    // Get payroll items by payroll run
    public List<PayrollItem> getPayrollItemsByPayrollRun(Long payrollRunId) {
        return payrollItemRepository.findByPayrollRun_PayrollRunId(payrollRunId);
    }

    // Delete payroll item
    public void deletePayrollItem(Long id) {
        payrollItemRepository.deleteById(id);
    }
}

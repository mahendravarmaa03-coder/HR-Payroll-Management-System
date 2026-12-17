
package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.PayrollItem;
import hr_payroll.hrpayroll.service.PayrollItemService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/payroll-items")
public class PayrollItemController {

    private final PayrollItemService payrollItemService;

    public PayrollItemController(PayrollItemService payrollItemService) {
        this.payrollItemService = payrollItemService;
    }

    // Create payroll item
    @PostMapping
    public PayrollItem createPayrollItem(@RequestBody PayrollItem payrollItem) {
        return payrollItemService.createPayrollItem(payrollItem);
    }

    // Get all payroll items
    @GetMapping
    public List<PayrollItem> getAllPayrollItems() {
        return payrollItemService.getAllPayrollItems();
    }

    // Get payroll item by ID
    @GetMapping("/{id}")
    public PayrollItem getPayrollItemById(@PathVariable Long id) {
        return payrollItemService.getPayrollItemById(id);
    }

    // Get payroll items by payroll run
    @GetMapping("/run/{payrollRunId}")
    public List<PayrollItem> getPayrollItemsByPayrollRun(
            @PathVariable Long payrollRunId) {
        return payrollItemService.getPayrollItemsByPayrollRun(payrollRunId);
    }

    // Delete payroll item
    @DeleteMapping("/{id}")
    public String deletePayrollItem(@PathVariable Long id) {
        payrollItemService.deletePayrollItem(id);
        return "Payroll item deleted successfully";
    }
}

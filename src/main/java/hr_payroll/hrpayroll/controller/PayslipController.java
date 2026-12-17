
package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.Payslip;
import hr_payroll.hrpayroll.service.PayslipService;

import org.springframework.web.bind.annotation.*;

import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import java.io.File;
import java.util.List;

@RestController
@RequestMapping("/api/payslips")
public class PayslipController {

    private final PayslipService payslipService;

    public PayslipController(PayslipService payslipService) {
        this.payslipService = payslipService;
    }

    // Create Payslip
    @PostMapping
    public Payslip createPayslip(@RequestBody Payslip payslip) {
        return payslipService.createPayslip(payslip);
    }

    // Get All Payslips
    @GetMapping
    public List<Payslip> getAllPayslips() {
        return payslipService.getAllPayslips();
    }

    // Get Payslip By ID
    @GetMapping("/{id}")
    public Payslip getPayslipById(@PathVariable Long id) {
        return payslipService.getPayslipById(id);
    }

    // Get Payslip By Payroll Item ID
    @GetMapping("/payroll-item/{payrollItemId}")
    public Payslip getPayslipByPayrollItemId(
            @PathVariable Long payrollItemId) {
        return payslipService.getPayslipByPayrollItemId(payrollItemId);
    }

    // Generate Actual PDF
    @PostMapping("/{id}/generate-pdf")
    public Payslip generatePdf(@PathVariable Long id) {
        return payslipService.generatePdf(id);
    }

    // Download Payslip PDF
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadPdf(@PathVariable Long id) {

        Payslip payslip = payslipService.getPayslipById(id);

        File file = new File(payslip.getDocumentPath());

        if (!file.exists() || !file.isFile()) {
            return ResponseEntity.notFound().build();
        }

        Resource resource = new FileSystemResource(file);

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + file.getName() + "\""
                )
                .body(resource);
    }

    // Delete Payslip
    @DeleteMapping("/{id}")
    public String deletePayslip(@PathVariable Long id) {
        payslipService.deletePayslip(id);
        return "Payslip deleted successfully";
    }
}

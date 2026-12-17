
package hr_payroll.hrpayroll.service;

import hr_payroll.hrpayroll.entity.Payslip;
import hr_payroll.hrpayroll.repository.PayslipRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PayslipService {

    private final PayslipRepository payslipRepository;
    private final PayslipPdfService payslipPdfService;

    public PayslipService(
            PayslipRepository payslipRepository,
            PayslipPdfService payslipPdfService) {

        this.payslipRepository = payslipRepository;
        this.payslipPdfService = payslipPdfService;
    }

    // Create Payslip
    public Payslip createPayslip(Payslip payslip) {
        return payslipRepository.save(payslip);
    }

    // Get All Payslips
    public List<Payslip> getAllPayslips() {
        return payslipRepository.findAll();
    }

    // Get Payslip By ID
    public Payslip getPayslipById(Long id) {
        return payslipRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Payslip not found"));
    }

    // Get Payslip By Payroll Item ID
    public Payslip getPayslipByPayrollItemId(Long payrollItemId) {
        return payslipRepository
                .findByPayrollItem_PayrollItemId(payrollItemId)
                .orElseThrow(() ->
                        new RuntimeException("Payslip not found"));
    }

    // Generate Actual PDF and Update Document Path
    public Payslip generatePdf(Long id) {

        Payslip payslip = getPayslipById(id);

        String filePath =
                payslipPdfService.generatePayslipPdf(payslip);

        payslip.setDocumentPath(filePath);

        return payslipRepository.save(payslip);
    }

    // Delete Payslip
    public void deletePayslip(Long id) {
        payslipRepository.deleteById(id);
    }
}

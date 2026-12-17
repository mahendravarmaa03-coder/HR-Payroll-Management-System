
package hr_payroll.hrpayroll.repository;

import hr_payroll.hrpayroll.entity.Payslip;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PayslipRepository extends JpaRepository<Payslip, Long> {

    Optional<Payslip> findByPayrollItem_PayrollItemId(Long payrollItemId);
}

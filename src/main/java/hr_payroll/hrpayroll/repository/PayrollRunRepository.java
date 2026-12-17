
package hr_payroll.hrpayroll.repository;

import hr_payroll.hrpayroll.entity.PayrollRun;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PayrollRunRepository extends JpaRepository<PayrollRun, Long> {
}


package hr_payroll.hrpayroll.repository;

import hr_payroll.hrpayroll.entity.PayrollItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PayrollItemRepository extends JpaRepository<PayrollItem, Long> {

    List<PayrollItem> findByPayrollRun_PayrollRunId(Long payrollRunId);

}

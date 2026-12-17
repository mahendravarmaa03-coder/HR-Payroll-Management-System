
package hr_payroll.hrpayroll.repository;

import hr_payroll.hrpayroll.entity.Holiday;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HolidayRepository extends JpaRepository<Holiday, Long> {
}

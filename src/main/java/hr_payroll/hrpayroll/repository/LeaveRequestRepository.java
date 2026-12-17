
package hr_payroll.hrpayroll.repository;

import hr_payroll.hrpayroll.entity.LeaveRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

}

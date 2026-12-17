package hr_payroll.hrpayroll.repository;

import hr_payroll.hrpayroll.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

}
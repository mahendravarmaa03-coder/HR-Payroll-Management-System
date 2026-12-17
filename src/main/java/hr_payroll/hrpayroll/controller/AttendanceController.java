package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.Attendance;
import hr_payroll.hrpayroll.service.AttendanceService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @PostMapping
    public Attendance createAttendance(@RequestBody Attendance attendance) {
        return attendanceService.saveAttendance(attendance);
    }

    @GetMapping
    public List<Attendance> getAllAttendance() {
        return attendanceService.getAllAttendance();
    }

    @GetMapping("/{id}")
    public Attendance getAttendanceById(@PathVariable Long id) {
        return attendanceService.getAttendanceById(id);
    }

    @PutMapping("/{id}")
    public Attendance updateAttendance(
        @PathVariable Long id,
        @RequestBody Attendance attendance) {

    Attendance existingAttendance =
            attendanceService.getAttendanceById(id);

    existingAttendance.setAttendanceDate(attendance.getAttendanceDate());
    existingAttendance.setCheckIn(attendance.getCheckIn());
    existingAttendance.setCheckOut(attendance.getCheckOut());
    existingAttendance.setStatus(attendance.getStatus());
    existingAttendance.setRemarks(attendance.getRemarks());

    return attendanceService.saveAttendance(existingAttendance);
}

    @DeleteMapping("/{id}")
    public String deleteAttendance(@PathVariable Long id) {
        attendanceService.deleteAttendance(id);
        return "Attendance deleted successfully";
    }
}

package hr_payroll.hrpayroll.controller;

import hr_payroll.hrpayroll.entity.LeaveRequest;
import hr_payroll.hrpayroll.service.LeaveRequestService;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;

    public LeaveRequestController(LeaveRequestService leaveRequestService) {
        this.leaveRequestService = leaveRequestService;
    }

    // Create leave request
    @PostMapping
    public LeaveRequest createLeaveRequest(@RequestBody LeaveRequest leaveRequest) {
        return leaveRequestService.saveLeaveRequest(leaveRequest);
    }

    // Get all leave requests
    @GetMapping
    public List<LeaveRequest> getAllLeaveRequests() {
        return leaveRequestService.getAllLeaveRequests();
    }

    // Get leave request by ID
    @GetMapping("/{id}")
    public LeaveRequest getLeaveRequestById(@PathVariable Long id) {
        return leaveRequestService.getLeaveRequestById(id);
    }

    // Update leave request
    @PutMapping("/{id}")
    public LeaveRequest updateLeaveRequest(
            @PathVariable Long id,
            @RequestBody LeaveRequest leaveRequest) {

        LeaveRequest existing =
                leaveRequestService.getLeaveRequestById(id);

        existing.setStartDate(leaveRequest.getStartDate());
        existing.setEndDate(leaveRequest.getEndDate());
        existing.setReason(leaveRequest.getReason());
        existing.setStatus(leaveRequest.getStatus());
        existing.setAdminRemarks(leaveRequest.getAdminRemarks());

        return leaveRequestService.saveLeaveRequest(existing);
    }

    // Delete leave request
    @DeleteMapping("/{id}")
    public String deleteLeaveRequest(@PathVariable Long id) {
        leaveRequestService.deleteLeaveRequest(id);
        return "Leave request deleted successfully";
    }

    // HR Review
    @PutMapping("/{id}/hr-review")
    public LeaveRequest reviewByHR(@PathVariable Long id) {
        return leaveRequestService.reviewByHR(id);
    }

    // Admin Approval
    @PutMapping("/{id}/admin-approve")
    public LeaveRequest approveByAdmin(
            @PathVariable Long id,
            @RequestParam Long adminId,
            @RequestParam(required = false) String remarks) {

        return leaveRequestService.approveByAdmin(id, adminId, remarks);
    }

    // Admin Rejection
    @PutMapping("/{id}/admin-reject")
    public LeaveRequest rejectByAdmin(
            @PathVariable Long id,
            @RequestParam Long adminId,
            @RequestParam(required = false) String remarks) {

        return leaveRequestService.rejectByAdmin(id, adminId, remarks);
    }
}

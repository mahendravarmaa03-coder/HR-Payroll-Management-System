
package hr_payroll.hrpayroll.service;

import hr_payroll.hrpayroll.entity.LeaveRequest;
import hr_payroll.hrpayroll.repository.LeaveRequestRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;

    public LeaveRequestService(LeaveRequestRepository leaveRequestRepository) {
        this.leaveRequestRepository = leaveRequestRepository;
    }

    // Create or save leave request
    public LeaveRequest saveLeaveRequest(LeaveRequest leaveRequest) {
        return leaveRequestRepository.save(leaveRequest);
    }

    // Get all leave requests
    public List<LeaveRequest> getAllLeaveRequests() {
        return leaveRequestRepository.findAll();
    }

    // Get leave request by ID
    public LeaveRequest getLeaveRequestById(Long id) {
        return leaveRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave request not found"));
    }

    // Delete leave request
    public void deleteLeaveRequest(Long id) {
        leaveRequestRepository.deleteById(id);
    }

    // HR Review
    public LeaveRequest reviewByHR(Long id) {

        LeaveRequest leaveRequest = getLeaveRequestById(id);

        if (!"PENDING_HR".equals(leaveRequest.getStatus())) {
            throw new RuntimeException("Leave request is not pending HR review");
        }

        leaveRequest.setStatus("PENDING_ADMIN");

        return leaveRequestRepository.save(leaveRequest);
    }

    // Admin Approval
    public LeaveRequest approveByAdmin(Long id, Long adminId, String remarks) {

        LeaveRequest leaveRequest = getLeaveRequestById(id);

        if (!"PENDING_ADMIN".equals(leaveRequest.getStatus())) {
            throw new RuntimeException("Leave request is not pending Admin approval");
        }

        leaveRequest.setStatus("APPROVED");
        leaveRequest.setApprovedBy(adminId);
        leaveRequest.setAdminRemarks(remarks);

        return leaveRequestRepository.save(leaveRequest);
    }

    // Admin Rejection
    public LeaveRequest rejectByAdmin(Long id, Long adminId, String remarks) {

        LeaveRequest leaveRequest = getLeaveRequestById(id);

        if (!"PENDING_ADMIN".equals(leaveRequest.getStatus())) {
            throw new RuntimeException("Leave request is not pending Admin approval");
        }

        leaveRequest.setStatus("REJECTED");
        leaveRequest.setApprovedBy(adminId);
        leaveRequest.setAdminRemarks(remarks);

        return leaveRequestRepository.save(leaveRequest);
    }
}

public class LeaveApprovalModule {

    ILeaveRecordRepository leaveRepo;
    IEmployeeRepository empRepo;

    public LeaveApprovalModule(ILeaveRecordRepository l, IEmployeeRepository e) {
        leaveRepo = l;
        empRepo = e;
    }

    /**
     * Determines whether a request requires the dual-approval flow
     * (Manager first, then HR).
     *
     * Triggers when:
     *  - numberOfDays > 2, OR
     *  - leaveType is "Sick" AND the employee's sick-leave balance is less than
     *    the requested days.
     */
    private boolean requiresDualApproval(LeaveRequestDTO req) {
        if (req.numberOfDays > 2) return true;
        if ("Sick".equalsIgnoreCase(req.leaveType)) {
            double balance = empRepo.getLeaveBalance(req.empID, req.leaveType);
            if (balance < req.numberOfDays) return true;
        }
        return false;
    }

    public void approve(String requestId) {

        LeaveRequestDTO req = leaveRepo.getLeaveRequestById(requestId);
        if (req == null) {
            throw new RuntimeException("REQUEST_NOT_FOUND");
        }

        // ----------------------------------------------------------------
        // STEP 1 – Manager approval
        // Handles both "PENDING_MANAGER" (explicit) and legacy "PENDING".
        // ----------------------------------------------------------------
        if ("PENDING_MANAGER".equals(req.status) || "PENDING".equals(req.status)) {

            if (requiresDualApproval(req)) {
                // Manager signs off but request must now go to HR.
                req.managerApproved = true;
                leaveRepo.updateLeaveStatus(requestId, "PENDING_HR", "Approved by Manager – awaiting HR sign-off");
                req.status       = "PENDING_HR";
                req.approverRole = "HR";
                System.out.println("Manager approved. Request escalated to HR for final approval.");
                return;
            }

            // Single-approval path: manager can fully approve right here.
            double balance = empRepo.getLeaveBalance(req.empID, req.leaveType);
            if (balance < req.numberOfDays) {
                throw new RuntimeException("INSUFFICIENT_LEAVE_BALANCE");
            }

            empRepo.updateLeaveBalance(req.empID, req.leaveType, -req.numberOfDays);
            leaveRepo.updateLeaveStatus(requestId, "APPROVED", "Approved by Manager");
            System.out.println("Leave fully approved by Manager (single-approval path).");
            return;
        }

        // ----------------------------------------------------------------
        // STEP 2 – HR approval
        // Only reachable after manager has already approved (managerApproved == true).
        // ----------------------------------------------------------------
        if ("PENDING_HR".equals(req.status)) {

            if (!req.managerApproved) {
                // Guard: HR cannot approve a request the manager has not seen yet.
                throw new RuntimeException("MANAGER_APPROVAL_REQUIRED_FIRST");
            }

            // For Sick leave, HR may approve even when balance is zero (policy allows it).
            if (!"Sick".equalsIgnoreCase(req.leaveType)) {
                double balance = empRepo.getLeaveBalance(req.empID, req.leaveType);
                if (balance < req.numberOfDays) {
                    throw new RuntimeException("INSUFFICIENT_LEAVE_BALANCE");
                }
            }

            empRepo.updateLeaveBalance(req.empID, req.leaveType, -req.numberOfDays);
            leaveRepo.updateLeaveStatus(requestId, "APPROVED", "Approved by HR");
            System.out.println("Leave fully approved by HR (dual-approval path complete).");
            return;
        }

        throw new RuntimeException("LEAVE_NOT_PENDING_APPROVAL");
    }
}
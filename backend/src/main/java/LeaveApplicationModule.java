import java.util.UUID;

public class LeaveApplicationModule {

    ILeaveRecordRepository repo;

    public LeaveApplicationModule(ILeaveRecordRepository repo) {
        this.repo = repo;
    }

    public String applyLeave(LeaveRequestDTO request) {

        request.requestID = UUID.randomUUID().toString();
        request.status = "PENDING_MANAGER";
        request.approverRole = "MANAGER";

        return repo.saveLeaveRequest(request);
    }
}
import java.util.List;

public interface ILeaveRecordRepository {
    String saveLeaveRequest(LeaveRequestDTO request);
    LeaveRequestDTO getLeaveRequestById(String requestId);
    boolean checkLeaveOverlap(String empId, String start, String end);
    boolean updateLeaveStatus(String requestId, String status, String comments);
    List<LeaveRequestDTO> getLeaveRequestsByEmployee(String empId);
}
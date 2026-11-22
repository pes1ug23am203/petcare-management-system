import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

public class DummyLeaveRepo implements ILeaveRecordRepository {

    HashMap<String, LeaveRequestDTO> db = new HashMap<>();

    public String saveLeaveRequest(LeaveRequestDTO request) {
        if (db == null) throw new RuntimeException("DATABASE_CONNECTION_ERROR");

        db.put(request.requestID, request);
        return request.requestID;
    }

    public LeaveRequestDTO getLeaveRequestById(String requestId) {
        return db.get(requestId);
    }

    public boolean checkLeaveOverlap(String empId, String start, String end) {
        LocalDate startDate = LocalDate.parse(start);
        LocalDate endDate = LocalDate.parse(end);
        for (LeaveRequestDTO request : db.values()) {
            if (!request.empID.equals(empId)) continue;
            if ("REJECTED".equals(request.status) || "CANCELLED".equals(request.status)) continue;
            LocalDate existingStart = LocalDate.parse(request.startDate);
            LocalDate existingEnd = LocalDate.parse(request.endDate);
            if (!endDate.isBefore(existingStart) && !startDate.isAfter(existingEnd)) {
                return true;
            }
        }
        return false;
    }

    public boolean updateLeaveStatus(String requestId, String status, String comments) {
        LeaveRequestDTO request = db.get(requestId);
        if (request == null) return false;
        request.status = status;
        request.comments = comments;
        return true;
    }

    public List<LeaveRequestDTO> getLeaveRequestsByEmployee(String empId) {
        List<LeaveRequestDTO> result = new ArrayList<>();
        for (LeaveRequestDTO request : db.values()) {
            if (request.empID.equals(empId)) {
                result.add(request);
            }
        }
        return result;
    }
}
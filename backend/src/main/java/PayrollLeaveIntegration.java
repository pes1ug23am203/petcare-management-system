import com.pesu.expensesubsystem.repository.LeaveRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class PayrollLeaveIntegration implements LeaveRepository {
    private final ILeaveRecordRepository leaveRepo;

    public PayrollLeaveIntegration(ILeaveRecordRepository leaveRepo) {
        this.leaveRepo = leaveRepo;
    }

    @Override
    public boolean isEmployeeOnLeave(String employeeId, LocalDate date) {
        return findActiveLeave(employeeId, date) != null;
    }

    @Override
    public List<LocalDate> getLeaveDates(String employeeId, LocalDate start, LocalDate end) {
        List<LocalDate> result = new ArrayList<>();
        Set<LocalDate> seen = new HashSet<>();
        List<LeaveRequestDTO> requests = leaveRepo.getLeaveRequestsByEmployee(employeeId);
        for (LeaveRequestDTO request : requests) {
            if ("REJECTED".equals(request.status) || "CANCELLED".equals(request.status)) continue;
            LocalDate leaveStart = LocalDate.parse(request.startDate);
            LocalDate leaveEnd = LocalDate.parse(request.endDate);
            LocalDate rangeStart = start.isBefore(leaveStart) ? leaveStart : start;
            LocalDate rangeEnd = end.isAfter(leaveEnd) ? leaveEnd : end;
            if (rangeStart.isAfter(rangeEnd)) continue;
            for (LocalDate date = rangeStart; !date.isAfter(rangeEnd); date = date.plusDays(1)) {
                if (seen.add(date)) {
                    result.add(date);
                }
            }
        }
        return result;
    }

    @Override
    public boolean hasTravelAuthorization(String employeeId, LocalDate date) {
        LeaveRequestDTO leave = findActiveLeave(employeeId, date);
        if (leave == null) return false;
        return "Special".equalsIgnoreCase(leave.requestCategory);
    }

    private LeaveRequestDTO findActiveLeave(String employeeId, LocalDate date) {
        List<LeaveRequestDTO> requests = leaveRepo.getLeaveRequestsByEmployee(employeeId);
        for (LeaveRequestDTO request : requests) {
            if ("REJECTED".equals(request.status) || "CANCELLED".equals(request.status)) continue;
            LocalDate start = LocalDate.parse(request.startDate);
            LocalDate end = LocalDate.parse(request.endDate);
            if (!date.isBefore(start) && !date.isAfter(end)) {
                return request;
            }
        }
        return null;
    }
}

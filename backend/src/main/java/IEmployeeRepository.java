public interface IEmployeeRepository {
    double getLeaveBalance(String empId, String leaveType);
    void updateLeaveBalance(String empId, String leaveType, double delta);
}
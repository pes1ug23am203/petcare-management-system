public interface IPayrollLeaveIntegration {
    boolean isOnLeave(String empId, String date);
    int getLeaveDays(String empId, String date);
    boolean isWorkLeave(String empId, String date);
}

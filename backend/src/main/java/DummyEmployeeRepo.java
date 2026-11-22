import java.util.HashMap;

public class DummyEmployeeRepo implements IEmployeeRepository {

    HashMap<String, Double> balance = new HashMap<>();

    public DummyEmployeeRepo() {
        balance.put("EMP001", 10.0);
        balance.put("EMP002", 8.0);
        balance.put("EMP003", 12.0);
        balance.put("EMP004", 6.0);
        balance.put("EMP005", 9.0);
    }

    public double getLeaveBalance(String empId, String leaveType) {
        return balance.getOrDefault(empId, 0.0);
    }

    public void updateLeaveBalance(String empId, String leaveType, double delta) {
        balance.put(empId, getLeaveBalance(empId, leaveType) + delta);
    }
}
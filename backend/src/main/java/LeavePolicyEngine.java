public class LeavePolicyEngine {

    ILeavePolicyRepository repo;

    public LeavePolicyEngine(ILeavePolicyRepository repo) {
        this.repo = repo;
    }

    public boolean validate(String empId, LeaveRequestDTO req) {

        LeavePolicyDTO policy = repo.getPolicyForEmployee(empId);

        if (policy == null) {
            throw new RuntimeException("POLICY_NOT_FOUND");
        }

        return req.numberOfDays <= policy.annualMaxDaysPerYear;
    }
}
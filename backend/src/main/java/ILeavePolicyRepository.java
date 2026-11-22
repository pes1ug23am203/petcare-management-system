public interface ILeavePolicyRepository {
    LeavePolicyDTO getPolicyForEmployee(String empId);
}
public class DummyPolicyRepo implements ILeavePolicyRepository {

    public LeavePolicyDTO getPolicyForEmployee(String empId) {
        return new LeavePolicyDTO();
    }
}
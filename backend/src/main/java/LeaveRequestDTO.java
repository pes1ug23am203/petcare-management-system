public class LeaveRequestDTO {
    public String requestID;
    public String empID;
    public String empName;
    public String leaveType;
    public String startDate;
    public String endDate;
    public int numberOfDays;
    public String status;
    public String reason;
    public String requestCategory;
    public String documentName;
    public String documentBase64;
    public String approverRole;
    public String comments;
    // Tracks whether the manager has already signed off (used in dual-approval flow)
    public boolean managerApproved;

    public String getRequestID() { return requestID; }
    public void setRequestID(String requestID) { this.requestID = requestID; }

    public String getEmpID() { return empID; }
    public void setEmpID(String empID) { this.empID = empID; }

    public String getEmpName() { return empName; }
    public void setEmpName(String empName) { this.empName = empName; }

    public String getLeaveType() { return leaveType; }
    public void setLeaveType(String leaveType) { this.leaveType = leaveType; }

    public String getStartDate() { return startDate; }
    public void setStartDate(String startDate) { this.startDate = startDate; }

    public String getEndDate() { return endDate; }
    public void setEndDate(String endDate) { this.endDate = endDate; }

    public int getNumberOfDays() { return numberOfDays; }
    public void setNumberOfDays(int numberOfDays) { this.numberOfDays = numberOfDays; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public String getRequestCategory() { return requestCategory; }
    public void setRequestCategory(String requestCategory) { this.requestCategory = requestCategory; }

    public String getDocumentName() { return documentName; }
    public void setDocumentName(String documentName) { this.documentName = documentName; }

    public String getApproverRole() { return approverRole; }
    public void setApproverRole(String approverRole) { this.approverRole = approverRole; }

    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }

    public boolean isManagerApproved() { return managerApproved; }
    public void setManagerApproved(boolean managerApproved) { this.managerApproved = managerApproved; }
}
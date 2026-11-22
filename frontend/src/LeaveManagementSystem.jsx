import { useState, useEffect, useCallback, useMemo } from "react";

const COLORS = {
  primary: "#1D9E75",
  primaryDark: "#0F6E56",
  primaryLight: "#E1F5EE",
  accent: "#378ADD",
  accentLight: "#E6F1FB",
  warning: "#BA7517",
  warningLight: "#FAEEDA",
  danger: "#A32D2D",
  dangerLight: "#FCEBEB",
  purple: "#534AB7",
  purpleLight: "#EEEDFE",
};

const readFileAsBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const initialEmployees = [
  { id: "EMP001", name: "Ananya Sharma", dept: "Engineering", role: "employee", password: "pass123", avatar: "AS", email: "ananya.sharma@company.com", phone: "+91-98765-43210", balance: { Annual: 10, Sick: 7, Casual: 5, Maternity: 0 } },
  { id: "EMP002", name: "Rohan Mehta", dept: "Marketing", role: "employee", password: "pass123", avatar: "RM", email: "rohan.mehta@company.com", phone: "+91-91234-56789", balance: { Annual: 8, Sick: 7, Casual: 5, Maternity: 0 } },
  { id: "EMP003", name: "Priya Nair", dept: "HR", role: "hr", password: "hr123", avatar: "PN", email: "priya.nair@company.com", phone: "+91-99887-77665", balance: { Annual: 12, Sick: 7, Casual: 5, Maternity: 0 } },
  { id: "EMP004", name: "Karthik Rajan", dept: "Finance", role: "employee", password: "pass123", avatar: "KR", email: "karthik.rajan@company.com", phone: "+91-98740-12345", balance: { Annual: 6, Sick: 7, Casual: 3, Maternity: 0 } },
  { id: "EMP005", name: "Divya Krishnan", dept: "Engineering", role: "employee", password: "pass123", avatar: "DK", email: "divya.krishnan@company.com", phone: "+91-91234-55667", balance: { Annual: 9, Sick: 7, Casual: 5, Maternity: 90 } },
  { id: "EMP006", name: "Amit Verma", dept: "Engineering", role: "manager", password: "mgr123", avatar: "AV", email: "amit.verma@company.com", phone: "+91-90012-34567", balance: { Annual: 12, Sick: 7, Casual: 5, Maternity: 0 } },
];

const HOLIDAYS = ["2026-01-26", "2026-08-15", "2026-10-02", "2026-12-25", "2026-11-01"];
const LEAVE_TYPES = ["Annual", "Sick", "Casual", "Maternity"];
const REQUEST_CATEGORIES = ["Standard", "Emergency", "Special"];
const POLICY_MAX = { Annual: 14, Sick: 7, Casual: 5, Maternity: 90 };

function daysBetween(start, end) {
  const s = new Date(start), e = new Date(end);
  const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24)) + 1;
  return diff > 0 ? diff : 1;
}

function Badge({ status }) {
  const map = {
    PENDING: { bg: "#FAEEDA", color: "#BA7517", label: "Pending" },
    PENDING_MANAGER: { bg: "#FAEEDA", color: "#BA7517", label: "Pending Manager" },
    PENDING_HR: { bg: "#FAEEDA", color: "#BA7517", label: "Pending HR" },
    APPROVED: { bg: "#EAF3DE", color: "#3B6D11", label: "Approved" },
    REJECTED: { bg: "#FCEBEB", color: "#A32D2D", label: "Rejected" },
    CANCELLED: { bg: "#F1EFE8", color: "#5F5E5A", label: "Cancelled" },
  };
  const s = map[status] || map.PENDING;
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: 11, fontWeight: 500, padding: "3px 10px", borderRadius: 20, letterSpacing: 0.3 }}>
      {s.label}
    </span>
  );
}

function Avatar({ initials, size = 36, color = COLORS.primary, light = COLORS.primaryLight }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: light, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 500, color, flexShrink: 0 }}>
      {initials}
    </div>
  );
}

function StatCard({ label, value, color = COLORS.primary, light }) {
  return (
    <div style={{ background: light || "#F1EFE8", borderRadius: 12, padding: "14px 18px", flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 12, color: "#888780", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 500, color }}>{value}</div>
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ background: "var(--color-background-primary, #fff)", borderRadius: 16, width: "100%", maxWidth: 520, boxShadow: "0 8px 40px rgba(0,0,0,0.18)", maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px 0" }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 500 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#888", lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: "16px 24px 24px" }}>{children}</div>
      </div>
    </div>
  );
}

function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", fontSize: 13, color: "#888780", marginBottom: 5 }}>{label}</label>}
      <input {...props} style={{ width: "100%", padding: "9px 12px", border: "0.5px solid var(--color-border-tertiary, #ddd)", borderRadius: 8, fontSize: 14, background: "var(--color-background-primary, #fff)", color: "var(--color-text-primary, #111)", boxSizing: "border-box", ...props.style }} />
    </div>
  );
}

function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", fontSize: 13, color: "#888780", marginBottom: 5 }}>{label}</label>}
      <select {...props} style={{ width: "100%", padding: "9px 12px", border: "0.5px solid var(--color-border-tertiary, #ddd)", borderRadius: 8, fontSize: 14, background: "var(--color-background-primary, #fff)", color: "var(--color-text-primary, #111)", boxSizing: "border-box", ...props.style }}>
        {children}
      </select>
    </div>
  );
}

function Btn({ children, variant = "primary", ...props }) {
  const styles = {
    primary: { background: COLORS.primary, color: "#fff", border: "none" },
    secondary: { background: "transparent", color: COLORS.primary, border: `1px solid ${COLORS.primary}` },
    danger: { background: COLORS.danger, color: "#fff", border: "none" },
    ghost: { background: "transparent", color: "#888780", border: "0.5px solid #ddd" },
  };
  return (
    <button {...props} style={{ padding: "9px 20px", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer", ...styles[variant], ...props.style }}>
      {children}
    </button>
  );
}

export default function App() {
  const [screen, setScreen] = useState("login");
  const [user, setUser] = useState(null);
  const [employees] = useState(initialEmployees);
  const [leaves, setLeaves] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [modal, setModal] = useState(null);
  const [loginForm, setLoginForm] = useState({ id: "", password: "" });
  const [applyForm, setApplyForm] = useState({ leaveType: "Annual", startDate: "", endDate: "", reason: "", category: "Standard", documentName: "", documentFile: null });

  const getMimeType = useCallback((fileName) => {
    if (!fileName) return "application/octet-stream";
    const lower = fileName.toLowerCase();
    if (lower.endsWith(".pdf")) return "application/pdf";
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    return "application/octet-stream";
  }, []);

  const getDocumentDataUrl = useCallback((name, base64) => {
    if (!base64) return null;
    const mime = getMimeType(name);
    return `data:${mime};base64,${base64}`;
  }, [getMimeType]);

  const needsDocument = useMemo(() => {
    if (!applyForm.startDate || !applyForm.endDate) return false;
    const days = daysBetween(applyForm.startDate, applyForm.endDate);
    return days > 2 || applyForm.category !== "Standard";
  }, [applyForm.startDate, applyForm.endDate, applyForm.category]);
  const [applyError, setApplyError] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [filterEmp, setFilterEmp] = useState("ALL");
  const [searchQ, setSearchQ] = useState("");
  const [hrCommentInput, setHrCommentInput] = useState("");

  const API_BASES = useMemo(() => Array.from({ length: 11 }, (_, i) => `http://localhost:${8080 + i}`), []);

  const apiFetch = useCallback(async (endpoint, options = {}) => {
    let lastError;
    for (const base of API_BASES) {
      try {
        const response = await fetch(base + endpoint, options);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError;
  }, [API_BASES]);

  const fetchLeaves = useCallback(async () => {
    try {
      const response = await apiFetch('/api/leaves/history');
      const data = await response.json();
      setLeaves(data.map(l => ({
        ...l,
        id: l.requestID || l.id,
        empName: employees.find(e => e.id === l.empID)?.name || l.empName || l.empID,
        appliedOn: l.appliedOn || new Date().toISOString().split("T")[0],
        reason: l.reason || "N/A"
      })));
    } catch (error) {
      console.error('Error fetching leaves:', error);
    }
  }, [employees, apiFetch]);

  useEffect(() => {
    if (screen === "app") {
      fetchLeaves();
    }
  }, [screen, fetchLeaves]);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  function handleLogin() {
    const emp = employees.find(e => e.id.toUpperCase() === loginForm.id.toUpperCase().trim() && e.password === loginForm.password.trim());
    if (!emp) { showToast("Invalid credentials. Try EMP001/pass123, EMP006/mgr123, or EMP003/hr123", "error"); return; }
    setUser(emp);
    setScreen("app");
    setActiveTab("dashboard");
    showToast(`Welcome back, ${emp.name.split(" ")[0]}!`);
  }

  async function handleApplyLeave() {
    setApplyError("");
    if (!applyForm.startDate || !applyForm.endDate || !applyForm.reason.trim()) {
      setApplyError("Please fill all fields."); return;
    }
    if (new Date(applyForm.endDate) < new Date(applyForm.startDate)) {
      setApplyError("End date cannot be before start date."); return;
    }
    if (HOLIDAYS.includes(applyForm.startDate)) {
      setApplyError("Selected start date is a public holiday."); return;
    }
    const days = daysBetween(applyForm.startDate, applyForm.endDate);
    if (applyForm.leaveType !== "Sick" && days > POLICY_MAX[applyForm.leaveType]) {
      setApplyError(`Max ${POLICY_MAX[applyForm.leaveType]} days allowed for ${applyForm.leaveType} leave.`); return;
    }
    const currentUser = employees.find(e => e.id === user.id);
    if (!currentUser) {
      setApplyError("User not found."); return;
    }
    if (applyForm.leaveType !== "Sick" && currentUser.balance[applyForm.leaveType] < days) {
      setApplyError(`Insufficient balance. You have ${currentUser.balance[applyForm.leaveType]} ${applyForm.leaveType} days remaining.`); return;
    }
    const overlap = leaves.some(l => l.empID === user.id && l.status !== "REJECTED" && l.status !== "CANCELLED" &&
      !(new Date(applyForm.endDate) < new Date(l.startDate) || new Date(applyForm.startDate) > new Date(l.endDate)));
    if (overlap) { setApplyError("You already have a leave during this period."); return; }

    const needsDocument = days > 2 || applyForm.category !== "Standard";
    if (needsDocument && !applyForm.documentName) {
      setApplyError("Please upload supporting documentation for this request."); return;
    }

    const needsDualApproval = days > 2;
    const approverRole = "MANAGER";
    const contactInfo = currentUser.email || currentUser.phone || "your contact";
    const request = {
      empID: user.id,
      empName: user.name,
      leaveType: applyForm.leaveType,
      startDate: applyForm.startDate,
      endDate: applyForm.endDate,
      numberOfDays: days,
      reason: applyForm.reason,
      requestCategory: applyForm.category,
      documentName: applyForm.documentName,
      documentBase64: applyForm.documentFile ? await readFileAsBase64(applyForm.documentFile) : null,
      approverRole,
      status: "PENDING_MANAGER"
    };

    try {
      const response = await apiFetch('/api/leaves/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });
      if (response.ok) {
        const returnedId = await response.json();
        const newLeave = {
          ...request,
          id: returnedId,
          requestID: returnedId,
          appliedOn: new Date().toISOString().split("T")[0],
        };
        setLeaves(prev => [...prev, newLeave]);
        showToast(`Leave submitted. Manager review started.${needsDualApproval ? " HR approval will be required after manager sign-off." : ""} Notification sent to ${contactInfo}.`);
        setApplyForm({ leaveType: "Annual", startDate: "", endDate: "", reason: "", category: "Standard", documentName: "", documentFile: null });
        setModal(null);
        setFilterStatus("ALL");
        setActiveTab("myLeaves");
      } else {
        setApplyError("Failed to apply leave.");
      }
    } catch (error) {
      setApplyError("Error applying leave.");
    }
  }

  async function handleApprove(leaveId) {
    try {
      const response = await apiFetch(`/api/leaves/approve/${leaveId}`, {
        method: 'POST'
      });
      if (response.ok) {
        showToast("Leave approved successfully!");
        setModal(null); setHrCommentInput("");
        fetchLeaves(); // Refresh leaves
      } else {
        showToast("Failed to approve leave.", "error");
      }
    } catch (error) {
      showToast("Error approving leave.", "error");
    }
  }

  function handleReject(leaveId) {
    setLeaves(prev => prev.map(l => l.id === leaveId ? { ...l, status: "REJECTED", comments: hrCommentInput || "Rejected by HR" } : l));
    setModal(null); setHrCommentInput("");
    showToast("Leave rejected.", "warning");
  }

  function handleCancelLeave(leaveId) {
    setLeaves(prev => prev.map(l => l.id === leaveId ? { ...l, status: "CANCELLED" } : l));
    showToast("Leave request cancelled.");
  }

  const myLeaves = leaves.filter(l => l.empID === user?.id);
  const currentEmp = employees.find(e => e.id === user?.id);
  const isHR = user?.role === "hr";
  const isManager = user?.role === "manager";

  const filteredLeaves = leaves.filter(l => {
    if (filterStatus !== "ALL") {
      if (filterStatus === "PENDING") {
        if (!l.status?.startsWith("PENDING")) return false;
      } else if (l.status !== filterStatus) {
        return false;
      }
    }
    if (filterEmp !== "ALL" && l.empID !== filterEmp) return false;
    if (searchQ && !l.empName.toLowerCase().includes(searchQ.toLowerCase()) && !l.id.toLowerCase().includes(searchQ.toLowerCase())) return false;
    return true;
  });

  const pendingLeaves = leaves.filter(l => {
    if (isManager) return l.status === "PENDING_MANAGER" && l.approverRole === "MANAGER";
    if (isHR) return l.status === "PENDING_HR" && l.approverRole === "HR";
    return l.status?.startsWith("PENDING");
  });

  const visibleRequests = filteredLeaves.filter(l => {
    if (isManager) return l.status === "PENDING_MANAGER" && l.approverRole === "MANAGER";
    if (isHR) return l.status === "PENDING_HR" && l.approverRole === "HR";
    return true;
  });

  if (screen === "login") {
    return (
      <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #E1F5EE 0%, #E6F1FB 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Georgia, 'Times New Roman', serif", padding: 20 }}>
        <div style={{ width: "100%", maxWidth: 420 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ width: 56, height: 56, background: COLORS.primary, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 26 }}>
              🌿
            </div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 400, color: COLORS.primaryDark, letterSpacing: -0.5 }}>LeaveFlow</h1>
            <p style={{ margin: "6px 0 0", color: "#888", fontSize: 14, fontFamily: "system-ui, sans-serif" }}>Company Leave Management</p>
          </div>
          <div style={{ background: "#fff", borderRadius: 20, padding: 32, boxShadow: "0 4px 32px rgba(29,158,117,0.12)" }}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 13, color: "#888780", marginBottom: 5, fontFamily: "system-ui" }}>Employee ID</label>
              <input value={loginForm.id} onChange={e => setLoginForm(p => ({ ...p, id: e.target.value }))}
                placeholder="e.g. EMP001" onKeyDown={e => e.key === "Enter" && handleLogin()}
                style={{ width: "100%", padding: "11px 14px", border: "1px solid #e0e0e0", borderRadius: 10, fontSize: 14, boxSizing: "border-box", fontFamily: "system-ui" }} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 13, color: "#888780", marginBottom: 5, fontFamily: "system-ui" }}>Password</label>
              <input type="password" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                placeholder="Enter password" onKeyDown={e => e.key === "Enter" && handleLogin()}
                style={{ width: "100%", padding: "11px 14px", border: "1px solid #e0e0e0", borderRadius: 10, fontSize: 14, boxSizing: "border-box", fontFamily: "system-ui" }} />
            </div>
            <button onClick={handleLogin} style={{ width: "100%", padding: "12px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 500, cursor: "pointer", fontFamily: "system-ui" }}>
              Sign In
            </button>
            <div style={{ marginTop: 20, padding: 14, background: COLORS.primaryLight, borderRadius: 10, fontSize: 12, color: COLORS.primaryDark, fontFamily: "system-ui" }}>
              <strong>Demo accounts:</strong><br />
              Employee: EMP001 / pass123<br />
              Manager: EMP006 / mgr123<br />
              HR: EMP003 / hr123
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabs = isHR
    ? [{ id: "dashboard", label: "Dashboard" }, { id: "requests", label: `Requests${pendingLeaves.length ? ` (${pendingLeaves.length})` : ""}` }, { id: "employees", label: "Employees" }, { id: "policy", label: "Policy" }]
    : isManager
      ? [{ id: "dashboard", label: "Dashboard" }, { id: "requests", label: `Team Requests${pendingLeaves.length ? ` (${pendingLeaves.length})` : ""}` }, { id: "myLeaves", label: "My Leaves" }, { id: "calendar", label: "Calendar" }]
      : [{ id: "dashboard", label: "Dashboard" }, { id: "myLeaves", label: "My Leaves" }, { id: "apply", label: "Apply Leave" }, { id: "calendar", label: "Calendar" }];

  return (
    <div style={{ minHeight: "100vh", background: "var(--color-background-tertiary, #f7f7f5)", fontFamily: "system-ui, sans-serif" }}>
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 20, zIndex: 999, background: toast.type === "error" ? COLORS.danger : toast.type === "warning" ? COLORS.warning : COLORS.primary, color: "#fff", padding: "12px 20px", borderRadius: 12, fontSize: 14, maxWidth: 320, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>
          {toast.msg}
        </div>
      )}

      <div style={{ background: "#fff", borderBottom: "0.5px solid #e8e8e8", padding: "0 24px", display: "flex", alignItems: "center", gap: 0, position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 0", marginRight: 32, flexShrink: 0 }}>
          <div style={{ width: 30, height: 30, background: COLORS.primary, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🌿</div>
          <span style={{ fontWeight: 600, fontSize: 15, color: COLORS.primaryDark, letterSpacing: -0.3 }}>LeaveFlow</span>
          {isHR && <span style={{ fontSize: 11, background: COLORS.purpleLight, color: COLORS.purple, padding: "2px 8px", borderRadius: 20, fontWeight: 500 }}>HR</span>}
          {isManager && <span style={{ fontSize: 11, background: COLORS.accentLight, color: COLORS.accent, padding: "2px 8px", borderRadius: 20, fontWeight: 500 }}>Manager</span>}
        </div>
        <div style={{ display: "flex", gap: 0, flex: 1 }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ padding: "16px 18px", background: "none", border: "none", borderBottom: activeTab === t.id ? `2px solid ${COLORS.primary}` : "2px solid transparent", fontSize: 14, color: activeTab === t.id ? COLORS.primary : "#888", fontWeight: activeTab === t.id ? 500 : 400, cursor: "pointer", whiteSpace: "nowrap" }}>
              {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ textAlign: "right", display: "none" }}></div>
          <Avatar initials={user?.avatar} size={34} />
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, lineHeight: 1.2 }}>{user?.name?.split(" ")[0]}</div>
            <div style={{ fontSize: 11, color: "#888" }}>{user?.dept}</div>
          </div>
          <button onClick={() => { setUser(null); setScreen("login"); }} style={{ marginLeft: 8, padding: "6px 14px", background: "none", border: "0.5px solid #ddd", borderRadius: 8, fontSize: 12, cursor: "pointer", color: "#888" }}>Sign out</button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 20px" }}>
        {/* EMPLOYEE DASHBOARD */}
        {!isHR && !isManager && activeTab === "dashboard" && (
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 400 }}>Good day, {user?.name?.split(" ")[0]} 👋</h2>
            <p style={{ margin: "0 0 24px", color: "#888", fontSize: 14 }}>{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 28 }}>
              {LEAVE_TYPES.map(lt => (
                <StatCard key={lt} label={`${lt} Balance`} value={currentEmp?.balance[lt] ?? 0} color={lt === "Annual" ? COLORS.primary : lt === "Sick" ? COLORS.accent : lt === "Casual" ? COLORS.warning : COLORS.purple} light={lt === "Annual" ? COLORS.primaryLight : lt === "Sick" ? COLORS.accentLight : lt === "Casual" ? COLORS.warningLight : COLORS.purpleLight} />
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>Recent Applications</h3>
                  <Btn variant="secondary" style={{ fontSize: 12, padding: "5px 12px" }} onClick={() => setActiveTab("myLeaves")}>View all</Btn>
                </div>
                {myLeaves.slice(0, 4).length === 0 ? (
                  <div style={{ color: "#aaa", fontSize: 14, textAlign: "center", padding: "24px 0" }}>No leaves yet</div>
                ) : myLeaves.slice(0, 4).map(l => (
                  <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "0.5px solid #f0f0f0" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{l.leaveType} Leave</div>
                      <div style={{ fontSize: 12, color: "#888" }}>{l.startDate} · {l.numberOfDays}d</div>
                    </div>
                    <Badge status={l.status} />
                  </div>
                ))}
              </div>

              <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", padding: 20 }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 500 }}>Quick Apply</h3>
                <Select label="Leave Type" value={applyForm.leaveType} onChange={e => setApplyForm(p => ({ ...p, leaveType: e.target.value }))}>
                  {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
                </Select>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  <Input label="Start Date" type="date" value={applyForm.startDate} onChange={e => setApplyForm(p => ({ ...p, startDate: e.target.value }))} />
                  <Input label="End Date" type="date" value={applyForm.endDate} onChange={e => setApplyForm(p => ({ ...p, endDate: e.target.value }))} />
                </div>
                {applyForm.startDate && applyForm.endDate && (
                  <div style={{ fontSize: 12, color: COLORS.primary, marginBottom: 10 }}>
                    {daysBetween(applyForm.startDate, applyForm.endDate)} day(s) selected
                  </div>
                )}
                <Input label="Reason" value={applyForm.reason} onChange={e => setApplyForm(p => ({ ...p, reason: e.target.value }))} placeholder="Brief reason..." />
                {applyError && <div style={{ fontSize: 12, color: COLORS.danger, marginBottom: 10 }}>{applyError}</div>}
                <Btn onClick={handleApplyLeave} style={{ width: "100%" }}>Submit Application</Btn>
              </div>
            </div>

            <div style={{ background: COLORS.warningLight, borderRadius: 12, padding: 16, marginTop: 16, display: "flex", gap: 12, alignItems: "flex-start" }}>
              <span style={{ fontSize: 18 }}>📅</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: COLORS.warning, marginBottom: 4 }}>Upcoming Holidays</div>
                <div style={{ fontSize: 12, color: "#5F5E5A" }}>Republic Day: Jan 26 · Independence Day: Aug 15 · Gandhi Jayanti: Oct 2 · Christmas: Dec 25</div>
              </div>
            </div>
          </div>
        )}

        {/* EMPLOYEE MY LEAVES */}
        {!isHR && !isManager && activeTab === "myLeaves" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 400 }}>My Leave History</h2>
              <Btn onClick={() => setActiveTab("apply")}>+ Apply Leave</Btn>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              {["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)} style={{ padding: "6px 14px", borderRadius: 20, border: `1px solid ${filterStatus === s ? COLORS.primary : "#ddd"}`, background: filterStatus === s ? COLORS.primaryLight : "transparent", color: filterStatus === s ? COLORS.primary : "#888", fontSize: 12, cursor: "pointer" }}>{s}</button>
              ))}
            </div>
            <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", overflow: "hidden" }}>
              {myLeaves.filter(l => filterStatus === "ALL" || (filterStatus === "PENDING" ? l.status?.startsWith("PENDING") : l.status === filterStatus)).length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>No leave records found</div>
              ) : myLeaves.filter(l => filterStatus === "ALL" || (filterStatus === "PENDING" ? l.status?.startsWith("PENDING") : l.status === filterStatus)).map(l => (
                <div key={l.id} style={{ padding: "16px 20px", borderBottom: "0.5px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ width: 44, height: 44, background: COLORS.primaryLight, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 500, color: COLORS.primary }}>
                      {l.leaveType.substring(0, 3)}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{l.leaveType} Leave · {l.numberOfDays} day{l.numberOfDays > 1 ? "s" : ""}</div>
                      <div style={{ fontSize: 12, color: "#888" }}>{l.startDate} to {l.endDate}</div>
                      <div style={{ fontSize: 12, color: "#aaa" }}>Reason: {l.reason}</div>
                      {l.comments && <div style={{ fontSize: 12, color: COLORS.warning }}>HR: {l.comments}</div>}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                    <Badge status={l.status} />
                    <div style={{ fontSize: 11, color: "#aaa" }}>Applied {l.appliedOn}</div>
                    {(l.status === "PENDING" || l.status === "PENDING_MANAGER" || l.status === "PENDING_HR") && (
                      <button onClick={() => handleCancelLeave(l.id)} style={{ fontSize: 11, color: COLORS.danger, background: "none", border: "none", cursor: "pointer", padding: 0 }}>Cancel</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* APPLY LEAVE PAGE */}
        {!isHR && !isManager && activeTab === "apply" && (
          <div style={{ maxWidth: 560 }}>
            <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 400 }}>Apply for Leave</h2>
            <p style={{ margin: "0 0 24px", color: "#888", fontSize: 14 }}>Submit a new leave request for approval</p>
            <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", padding: 24 }}>
              <Select label="Leave Type" value={applyForm.leaveType} onChange={e => setApplyForm(p => ({ ...p, leaveType: e.target.value }))}>
                {LEAVE_TYPES.map(t => <option key={t}>{t}</option>)}
              </Select>
              <div style={{ background: COLORS.primaryLight, borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: 13 }}>
                <span style={{ color: "#888" }}>Available balance: </span>
                <span style={{ fontWeight: 500, color: COLORS.primary }}>{currentEmp?.balance[applyForm.leaveType]} days</span>
                <span style={{ color: "#888" }}> · Max per request: {applyForm.leaveType === "Sick" ? "Unlimited" : `${POLICY_MAX[applyForm.leaveType]} days`}</span>
              </div>
              {applyForm.leaveType === "Sick" && applyForm.startDate && applyForm.endDate && daysBetween(applyForm.startDate, applyForm.endDate) > currentEmp?.balance.Sick && (
                <div style={{ color: COLORS.accent, fontSize: 13, marginBottom: 14 }}>
                  Sick leave beyond your current balance is allowed and will be routed to manager then HR for approval.
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Input label="Start Date" type="date" value={applyForm.startDate} onChange={e => setApplyForm(p => ({ ...p, startDate: e.target.value }))} />
                <Input label="End Date" type="date" value={applyForm.endDate} onChange={e => setApplyForm(p => ({ ...p, endDate: e.target.value }))} />
              </div>
              {applyForm.startDate && applyForm.endDate && new Date(applyForm.endDate) >= new Date(applyForm.startDate) && (
                <div style={{ fontSize: 13, color: COLORS.primary, marginBottom: 14, fontWeight: 500 }}>
                  ⏱ {daysBetween(applyForm.startDate, applyForm.endDate)} working day(s) selected
                </div>
              )}
              <Select label="Request Category" value={applyForm.category} onChange={e => setApplyForm(p => ({ ...p, category: e.target.value }))}>
                {REQUEST_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </Select>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, color: "#888780", marginBottom: 5 }}>Supporting Document</label>
                <input type="file" accept=".pdf,.jpg,.png" onChange={e => {
                  const file = e.target.files[0];
                  setApplyForm(p => ({ ...p, documentFile: file, documentName: file?.name || "" }));
                }}
                  style={{ width: "100%", padding: "10px 12px", border: "0.5px solid #ddd", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
                {applyForm.documentName && <div style={{ marginTop: 8, fontSize: 12, color: COLORS.primary }}>Uploaded: {applyForm.documentName}</div>}
                {needsDocument && !applyForm.documentName && <div style={{ marginTop: 8, fontSize: 12, color: COLORS.warning }}>This leave requires supporting documentation.</div>}
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 13, color: "#888780", marginBottom: 5 }}>Reason for leave</label>
                <textarea value={applyForm.reason} onChange={e => setApplyForm(p => ({ ...p, reason: e.target.value }))}
                  placeholder="Please describe your reason..." rows={3}
                  style={{ width: "100%", padding: "9px 12px", border: "0.5px solid #ddd", borderRadius: 8, fontSize: 14, boxSizing: "border-box", resize: "vertical", fontFamily: "inherit" }} />
              </div>
              {applyError && <div style={{ fontSize: 13, color: COLORS.danger, background: COLORS.dangerLight, padding: "10px 14px", borderRadius: 8, marginBottom: 14 }}>{applyError}</div>}
              <div style={{ display: "flex", gap: 10 }}>
                <Btn onClick={handleApplyLeave} style={{ flex: 1 }}>Submit Application</Btn>
                <Btn variant="ghost" onClick={() => setApplyForm({ leaveType: "Annual", startDate: "", endDate: "", reason: "", category: "Standard", documentName: "", documentFile: null })}>Clear</Btn>
              </div>
            </div>
          </div>
        )}

        {/* CALENDAR VIEW */}
        {!isHR && activeTab === "calendar" && (
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 400 }}>Leave Calendar</h2>
            <p style={{ margin: "0 0 24px", color: "#888", fontSize: 14 }}>Your upcoming and past leaves at a glance</p>
            <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", padding: 24 }}>
              <CalendarView leaves={myLeaves} holidays={HOLIDAYS} />
            </div>
          </div>
        )}

        {/* MANAGER DASHBOARD */}
        {isManager && activeTab === "dashboard" && (
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 400 }}>Good day, {user?.name?.split(" ")[0]} 👋</h2>
            <p style={{ margin: "0 0 24px", color: "#888", fontSize: 14 }}>{new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 28 }}>
              <StatCard label="My Annual Balance" value={currentEmp?.balance["Annual"] ?? 0} color={COLORS.primary} light={COLORS.primaryLight} />
              <StatCard label="Pending Approvals" value={pendingLeaves.length} color={COLORS.warning} light={COLORS.warningLight} />
              <StatCard label="Team Requests" value={leaves.filter(l => employees.find(e => e.id === l.empID)?.dept === currentEmp?.dept).length} color={COLORS.accent} light={COLORS.accentLight} />
              <StatCard label="Approved" value={leaves.filter(l => l.status === "APPROVED" && employees.find(e => e.id === l.empID)?.dept === currentEmp?.dept).length} color={COLORS.purple} light={COLORS.purpleLight} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>Pending Team Requests</h3>
                  <Btn variant="secondary" style={{ fontSize: 12, padding: "5px 12px" }} onClick={() => setActiveTab("requests")}>View all</Btn>
                </div>
                {pendingLeaves.slice(0, 4).length === 0 ? (
                  <div style={{ color: "#aaa", fontSize: 14, textAlign: "center", padding: "24px 0" }}>No pending requests</div>
                ) : pendingLeaves.slice(0, 4).map(l => (
                  <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "0.5px solid #f0f0f0" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{l.empName}</div>
                      <div style={{ fontSize: 12, color: "#888" }}>{l.leaveType} · {l.numberOfDays}d · {l.startDate}</div>
                    </div>
                    <Btn style={{ fontSize: 11, padding: "4px 10px" }} onClick={() => { setHrCommentInput(""); setModal({ type: "review", leave: l }); }}>Review</Btn>
                  </div>
                ))}
              </div>
              <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>My Recent Leaves</h3>
                  <Btn variant="secondary" style={{ fontSize: 12, padding: "5px 12px" }} onClick={() => setActiveTab("myLeaves")}>View all</Btn>
                </div>
                {myLeaves.slice(0, 4).length === 0 ? (
                  <div style={{ color: "#aaa", fontSize: 14, textAlign: "center", padding: "24px 0" }}>No leaves yet</div>
                ) : myLeaves.slice(0, 4).map(l => (
                  <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "0.5px solid #f0f0f0" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{l.leaveType} Leave</div>
                      <div style={{ fontSize: 12, color: "#888" }}>{l.startDate} · {l.numberOfDays}d</div>
                    </div>
                    <Badge status={l.status} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MANAGER MY LEAVES */}
        {isManager && activeTab === "myLeaves" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 400 }}>My Leave History</h2>
            </div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
              {["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)} style={{ padding: "6px 14px", borderRadius: 20, border: `1px solid ${filterStatus === s ? COLORS.primary : "#ddd"}`, background: filterStatus === s ? COLORS.primaryLight : "transparent", color: filterStatus === s ? COLORS.primary : "#888", fontSize: 12, cursor: "pointer" }}>{s}</button>
              ))}
            </div>
            <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", overflow: "hidden" }}>
              {myLeaves.filter(l => filterStatus === "ALL" || (filterStatus === "PENDING" ? l.status?.startsWith("PENDING") : l.status === filterStatus)).length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>No leave records found</div>
              ) : myLeaves.filter(l => filterStatus === "ALL" || (filterStatus === "PENDING" ? l.status?.startsWith("PENDING") : l.status === filterStatus)).map(l => (
                <div key={l.id} style={{ padding: "16px 20px", borderBottom: "0.5px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ width: 44, height: 44, background: COLORS.primaryLight, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 500, color: COLORS.primary }}>
                      {l.leaveType.substring(0, 3)}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{l.leaveType} Leave · {l.numberOfDays} day{l.numberOfDays > 1 ? "s" : ""}</div>
                      <div style={{ fontSize: 12, color: "#888" }}>{l.startDate} to {l.endDate}</div>
                      <div style={{ fontSize: 12, color: "#aaa" }}>Reason: {l.reason}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6 }}>
                    <Badge status={l.status} />
                    <div style={{ fontSize: 11, color: "#aaa" }}>Applied {l.appliedOn}</div>
                    {(l.status === "PENDING" || l.status === "PENDING_MANAGER" || l.status === "PENDING_HR") && (
                      <button onClick={() => handleCancelLeave(l.id)} style={{ fontSize: 11, color: COLORS.danger, background: "none", border: "none", cursor: "pointer", padding: 0 }}>Cancel</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HR DASHBOARD */}
        {isHR && activeTab === "dashboard" && (
          <div>
            <h2 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 400 }}>HR Dashboard</h2>
            <p style={{ margin: "0 0 24px", color: "#888", fontSize: 14 }}>Overview of company leave status</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12, marginBottom: 28 }}>
              <StatCard label="Total Employees" value={employees.length} color={COLORS.primary} light={COLORS.primaryLight} />
              <StatCard label="Pending Requests" value={pendingLeaves.length} color={COLORS.warning} light={COLORS.warningLight} />
              <StatCard label="Approved Today" value={leaves.filter(l => l.status === "APPROVED" && l.appliedOn === new Date().toISOString().split("T")[0]).length} color={COLORS.accent} light={COLORS.accentLight} />
              <StatCard label="Total Requests" value={leaves.length} color={COLORS.purple} light={COLORS.purpleLight} />
            </div>

            {pendingLeaves.length > 0 && (
              <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", padding: 20, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>Pending Approvals</h3>
                  <Btn variant="secondary" style={{ fontSize: 12, padding: "5px 12px" }} onClick={() => setActiveTab("requests")}>View all</Btn>
                </div>
                {pendingLeaves.slice(0, 3).map(l => {
                  const emp = employees.find(e => e.id === l.empID);
                  return (
                    <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "0.5px solid #f0f0f0" }}>
                      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                        <Avatar initials={emp?.avatar} size={36} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{l.empName}</div>
                          <div style={{ fontSize: 12, color: "#888" }}>{l.leaveType} · {l.numberOfDays}d · {l.startDate}</div>
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Btn style={{ fontSize: 12, padding: "5px 14px" }} onClick={() => { setHrCommentInput(""); setModal({ type: "review", leave: l }); }}>Review</Btn>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", padding: 20 }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 500 }}>Leave Type Distribution</h3>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 10 }}>
                {LEAVE_TYPES.map(lt => {
                  const count = leaves.filter(l => l.leaveType === lt && l.status === "APPROVED").length;
                  const colors = { Annual: [COLORS.primary, COLORS.primaryLight], Sick: [COLORS.accent, COLORS.accentLight], Casual: [COLORS.warning, COLORS.warningLight], Maternity: [COLORS.purple, COLORS.purpleLight] };
                  return (
                    <div key={lt} style={{ background: colors[lt][1], borderRadius: 12, padding: "14px 16px" }}>
                      <div style={{ fontSize: 12, color: "#888", marginBottom: 4 }}>{lt} (approved)</div>
                      <div style={{ fontSize: 22, fontWeight: 500, color: colors[lt][0] }}>{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* HR / Manager REQUESTS */}
        {(isHR || isManager) && activeTab === "requests" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 400 }}>{isManager ? "Team Leave Requests" : "Leave Requests"}</h2>
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
              <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search employee..." style={{ padding: "8px 14px", border: "0.5px solid #ddd", borderRadius: 8, fontSize: 13, width: 200 }} />
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ padding: "8px 12px", border: "0.5px solid #ddd", borderRadius: 8, fontSize: 13 }}>
                {["ALL", "PENDING", "APPROVED", "REJECTED", "CANCELLED"].map(s => <option key={s}>{s}</option>)}
              </select>
              <select value={filterEmp} onChange={e => setFilterEmp(e.target.value)} style={{ padding: "8px 12px", border: "0.5px solid #ddd", borderRadius: 8, fontSize: 13 }}>
                <option value="ALL">All Employees</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", overflow: "hidden" }}>
              {visibleRequests.length === 0 ? (
                <div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>No requests found</div>
              ) : visibleRequests.map(l => {
                const emp = employees.find(e => e.id === l.empID);
                return (
                  <div key={l.id} style={{ padding: "16px 20px", borderBottom: "0.5px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                      <Avatar initials={emp?.avatar} size={42} />
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{l.empName} · {l.leaveType}</div>
                        <div style={{ fontSize: 12, color: "#888" }}>{l.startDate} to {l.endDate} · {l.numberOfDays} day{l.numberOfDays > 1 ? "s" : ""}</div>
                        <div style={{ fontSize: 12, color: "#aaa" }}>Reason: {l.reason} · Applied: {l.appliedOn}</div>
                        {l.requestCategory && <div style={{ fontSize: 12, color: COLORS.primary }}>Category: {l.requestCategory}</div>}
                        {l.documentName && (
                          <div style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12 }}>
                            <span style={{ color: COLORS.accent }}>Document: {l.documentName}</span>
                            {l.documentBase64 && (
                              <button onClick={() => setModal({ type: "review", leave: l })}
                                style={{ background: "none", border: "none", color: COLORS.primary, textDecoration: "underline", cursor: "pointer", fontSize: 12, padding: 0 }}>
                                View document
                              </button>
                            )}
                          </div>
                        )}
                        {l.comments && <div style={{ fontSize: 12, color: COLORS.warning }}>Comment: {l.comments}</div>}
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                      <Badge status={l.status} />
                        {(l.status === "PENDING" || l.status === "PENDING_MANAGER" || l.status === "PENDING_HR") && (
                        <Btn style={{ fontSize: 12, padding: "5px 14px" }} onClick={() => { setHrCommentInput(""); setModal({ type: "review", leave: l }); }}>Review</Btn>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* HR EMPLOYEES */}
        {isHR && activeTab === "employees" && (
          <div>
            <h2 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 400 }}>Employee Leave Balances</h2>
            <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", overflow: "hidden" }}>
              <div style={{ padding: "12px 20px", background: "#f9f9f7", borderBottom: "0.5px solid #e8e8e8", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 8, fontSize: 12, color: "#888", fontWeight: 500 }}>
                <div>Employee</div>
                <div>Dept</div>
                <div>Annual</div>
                <div>Sick</div>
                <div>Casual</div>
                <div>Actions</div>
              </div>
              {employees.map(emp => (
                <div key={emp.id} style={{ padding: "14px 20px", borderBottom: "0.5px solid #f0f0f0", display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr", gap: 8, alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Avatar initials={emp.avatar} size={34} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{emp.name}</div>
                      <div style={{ fontSize: 11, color: "#aaa" }}>{emp.id}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 13, color: "#888" }}>{emp.dept}</div>
                  <div style={{ fontSize: 13, color: emp.balance.Annual < 3 ? COLORS.danger : COLORS.primary, fontWeight: 500 }}>{emp.balance.Annual}</div>
                  <div style={{ fontSize: 13, color: emp.balance.Sick < 2 ? COLORS.danger : COLORS.accent, fontWeight: 500 }}>{emp.balance.Sick}</div>
                  <div style={{ fontSize: 13, color: emp.balance.Casual < 2 ? COLORS.danger : COLORS.warning, fontWeight: 500 }}>{emp.balance.Casual}</div>
                  <button onClick={() => setModal({ type: "empDetail", emp })} style={{ fontSize: 12, color: COLORS.primary, background: "none", border: `1px solid ${COLORS.primary}`, borderRadius: 6, padding: "4px 10px", cursor: "pointer" }}>Details</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HR POLICY */}
        {isHR && activeTab === "policy" && (
          <div style={{ maxWidth: 620 }}>
            <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 400 }}>Leave Policy</h2>
            <p style={{ margin: "0 0 24px", color: "#888", fontSize: 14 }}>Company-wide leave entitlements and rules</p>
            <div style={{ background: "#fff", borderRadius: 16, border: "0.5px solid #e8e8e8", overflow: "hidden", marginBottom: 16 }}>
              {[
                { type: "Annual Leave", days: 14, color: COLORS.primary, light: COLORS.primaryLight, desc: "Planned vacations, personal time off" },
                { type: "Sick Leave", days: 7, color: COLORS.accent, light: COLORS.accentLight, desc: "Medical reasons, illness, doctor visits" },
                { type: "Casual Leave", days: 5, color: COLORS.warning, light: COLORS.warningLight, desc: "Unplanned/emergency personal matters" },
                { type: "Maternity Leave", days: 90, color: COLORS.purple, light: COLORS.purpleLight, desc: "Childbirth and childcare (female employees)" },
              ].map(p => (
                <div key={p.type} style={{ padding: "20px 24px", borderBottom: "0.5px solid #f0f0f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                    <div style={{ width: 48, height: 48, background: p.light, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 600, color: p.color }}>{p.days}</div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{p.type}</div>
                      <div style={{ fontSize: 12, color: "#888" }}>{p.desc}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 12, color: p.color, background: p.light, padding: "4px 12px", borderRadius: 20 }}>{p.days} days/year</div>
                </div>
              ))}
            </div>
            <div style={{ background: COLORS.warningLight, borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: COLORS.warning, marginBottom: 8 }}>Policy Notes</div>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: "#5F5E5A", lineHeight: 2 }}>
                <li>Leaves exceeding 2 days require supporting documentation</li>
                <li>Leave cannot be applied on public holidays</li>
                <li>Minimum 24 hours advance notice required for casual leave</li>
                <li>Maternity leave is non-transferable and subject to eligibility</li>
                <li>Unused annual leave can be carried forward up to 5 days</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {modal?.type === "review" && (
        <Modal title="Review Leave Request" onClose={() => setModal(null)}>
          <div style={{ background: "#f9f9f7", borderRadius: 12, padding: 16, marginBottom: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 13 }}>
              {[
                ["Employee", modal.leave.empName],
                ["Employee ID", modal.leave.empID],
                ["Leave Type", modal.leave.leaveType],
                ["Category", modal.leave.requestCategory || "Standard"],
                ["Duration", `${modal.leave.numberOfDays} day(s)`],
                ["From", modal.leave.startDate],
                ["To", modal.leave.endDate],
                ["Applied On", modal.leave.appliedOn],
                ["Reason", modal.leave.reason],
                ["Document", modal.leave.documentName || "None"],
              ].map(([k, v]) => (
                <div key={k}>
                  <div style={{ color: "#aaa", fontSize: 11 }}>{k}</div>
                  <div style={{ fontWeight: 500, marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>
            {modal.leave.documentBase64 && (() => {
              const url = getDocumentDataUrl(modal.leave.documentName, modal.leave.documentBase64);
              const mime = getMimeType(modal.leave.documentName);
              return (
                <div style={{ marginTop: 14 }}>
                  <div style={{ marginBottom: 10, fontSize: 13, color: COLORS.primary }}>Supporting document preview</div>
                  {mime === "application/pdf" ? (
                    <object data={url} type={mime} width="100%" height="420" style={{ border: "1px solid #ddd", borderRadius: 12 }}>
                      <p style={{ fontSize: 13, color: "#555" }}>Preview unavailable. <a href={url} target="_blank" rel="noreferrer" style={{ color: COLORS.primary }}>Open in a new tab</a>.</p>
                    </object>
                  ) : mime.startsWith("image/") ? (
                    <img src={url} alt={modal.leave.documentName} style={{ width: "100%", maxHeight: 420, objectFit: "contain", border: "1px solid #ddd", borderRadius: 12 }} />
                  ) : (
                    <div style={{ padding: 14, border: "1px solid #ddd", borderRadius: 12, background: "#f9f9f7" }}>
                      <p style={{ margin: 0, fontSize: 13, color: "#555" }}>Inline preview is not available for this file type.</p>
                      <a href={url} target="_blank" rel="noreferrer" style={{ color: COLORS.primary, textDecoration: "underline", fontSize: 13 }}>Open in a new tab</a>
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
          {(() => {
            const emp = employees.find(e => e.id === modal.leave.empID);
            const bal = emp?.balance[modal.leave.leaveType] ?? 0;
            return (
              <div style={{ background: bal >= modal.leave.numberOfDays ? COLORS.primaryLight : COLORS.dangerLight, borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: bal >= modal.leave.numberOfDays ? COLORS.primary : COLORS.danger }}>
                Available {modal.leave.leaveType} balance: <strong>{bal} days</strong>
                {bal < modal.leave.numberOfDays && " — Insufficient!"}
              </div>
            );
          })()}
          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, color: "#888", marginBottom: 6 }}>HR Comment (optional)</label>
            <textarea value={hrCommentInput} onChange={e => setHrCommentInput(e.target.value)} rows={2} placeholder="Add a note..."
              style={{ width: "100%", padding: "9px 12px", border: "0.5px solid #ddd", borderRadius: 8, fontSize: 14, boxSizing: "border-box", resize: "vertical", fontFamily: "inherit" }} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={() => handleApprove(modal.leave.id)} style={{ flex: 1 }}>Approve</Btn>
            <Btn variant="danger" onClick={() => handleReject(modal.leave.id)} style={{ flex: 1 }}>Reject</Btn>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
          </div>
        </Modal>
      )}

      {modal?.type === "empDetail" && (
        <Modal title="Employee Details" onClose={() => setModal(null)}>
          <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20 }}>
            <Avatar initials={modal.emp.avatar} size={50} />
            <div>
              <div style={{ fontSize: 16, fontWeight: 500 }}>{modal.emp.name}</div>
              <div style={{ fontSize: 13, color: "#888" }}>{modal.emp.id} · {modal.emp.dept}</div>
              <span style={{ fontSize: 11, background: modal.emp.role === "hr" ? COLORS.purpleLight : COLORS.primaryLight, color: modal.emp.role === "hr" ? COLORS.purple : COLORS.primary, padding: "2px 8px", borderRadius: 20 }}>{modal.emp.role.toUpperCase()}</span>
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>Leave Balances</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {LEAVE_TYPES.map(lt => (
                <div key={lt} style={{ background: "#f9f9f7", borderRadius: 10, padding: "12px 14px" }}>
                  <div style={{ fontSize: 11, color: "#aaa" }}>{lt}</div>
                  <div style={{ fontSize: 20, fontWeight: 500, color: modal.emp.balance[lt] < 2 ? COLORS.danger : COLORS.primary }}>{modal.emp.balance[lt]}</div>
                  <div style={{ fontSize: 11, color: "#aaa" }}>of {lt === "Sick" ? "Unlimited" : `${POLICY_MAX[lt]} days`}</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 10 }}>Leave History</div>
            {leaves.filter(l => l.empID === modal.emp.id).slice(0, 5).map(l => (
              <div key={l.id} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "8px 0", borderBottom: "0.5px solid #f0f0f0" }}>
                <span>{l.leaveType} · {l.numberOfDays}d · {l.startDate}</span>
                <Badge status={l.status} />
              </div>
            ))}
            {leaves.filter(l => l.empID === modal.emp.id).length === 0 && <div style={{ color: "#aaa", fontSize: 13 }}>No leave history</div>}
          </div>
        </Modal>
      )}
    </div>
  );
}

function CalendarView({ leaves, holidays }) {
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 3, 1));
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function getDateStatus(day) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (holidays.includes(dateStr)) return "holiday";
    const leave = leaves.find(l => dateStr >= l.startDate && dateStr <= l.endDate);
    return leave ? leave.status.toLowerCase() : null;
  }

  const statusColors = {
    holiday: { bg: COLORS.warningLight, color: COLORS.warning },
    pending: { bg: "#FAEEDA", color: "#BA7517" },
    approved: { bg: COLORS.primaryLight, color: COLORS.primary },
    rejected: { bg: COLORS.dangerLight, color: COLORS.danger },
    cancelled: { bg: "#F1EFE8", color: "#888" },
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <button onClick={() => setCurrentMonth(new Date(year, month - 1, 1))} style={{ background: "none", border: "0.5px solid #ddd", borderRadius: 8, padding: "6px 12px", cursor: "pointer" }}>‹</button>
        <span style={{ fontWeight: 500 }}>{monthNames[month]} {year}</span>
        <button onClick={() => setCurrentMonth(new Date(year, month + 1, 1))} style={{ background: "none", border: "0.5px solid #ddd", borderRadius: 8, padding: "6px 12px", cursor: "pointer" }}>›</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8 }}>
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => (
          <div key={d} style={{ textAlign: "center", fontSize: 11, color: "#888", padding: "4px 0" }}>{d}</div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {Array(firstDay).fill(null).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
          const status = getDateStatus(day);
          const sc = statusColors[status];
          const isToday = day === 16 && month === 3 && year === 2026;
          return (
            <div key={day} style={{ aspectRatio: "1", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, background: sc ? sc.bg : "transparent", color: sc ? sc.color : isToday ? COLORS.primary : "var(--color-text-primary, #111)", fontWeight: isToday ? 600 : 400, border: isToday ? `2px solid ${COLORS.primary}` : "none", cursor: "default" }}>
              {day}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 16, flexWrap: "wrap" }}>
        {Object.entries({ approved: "Approved", pending: "Pending", holiday: "Holiday", rejected: "Rejected" }).map(([k, v]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
            <div style={{ width: 12, height: 12, borderRadius: 3, background: statusColors[k].bg, border: `1px solid ${statusColors[k].color}` }} />
            <span style={{ color: "#888" }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
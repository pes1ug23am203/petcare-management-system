import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import com.google.gson.Gson;
import java.io.*;
import java.net.InetSocketAddress;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.stream.Collectors;

public class MainApp {

    private static final Gson gson = new Gson();

    public static void main(String[] args) throws IOException {
        // Initialize repos
        ILeaveRecordRepository leaveRepo = new DummyLeaveRepo();
        IEmployeeRepository empRepo = new DummyEmployeeRepo();
        ILeavePolicyRepository policyRepo = new DummyPolicyRepo();

        LeaveApplicationModule app = new LeaveApplicationModule(leaveRepo);
        LeaveApprovalModule approval = new LeaveApprovalModule(leaveRepo, empRepo);
        PayrollLeaveIntegration payrollIntegration = new PayrollLeaveIntegration(leaveRepo);

        HttpServer server;
        int port = 8080;
        while (true) {
            try {
                server = HttpServer.create(new InetSocketAddress(port), 0);
                break;
            } catch (IOException bindException) {
                System.out.println("Port " + port + " is already in use, trying " + (port + 1) + "...");
                port++;
                if (port > 8090) {
                    throw new RuntimeException("No available ports found between 8080-8090");
                }
            }
        }

        server.createContext("/api/leaves/apply", new ApplyHandler(app));
        server.createContext("/api/leaves/approve", new ApproveHandler(approval));
        server.createContext("/api/leaves/balance", new BalanceHandler(empRepo));
        server.createContext("/api/leaves/history", new HistoryHandler(leaveRepo));
        server.createContext("/api/payroll/status", new PayrollStatusHandler(payrollIntegration));
        server.setExecutor(null);
        server.start();
        System.out.println("Server started on port " + port);
    }

    private static void applyCors(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    }

    static class ApplyHandler implements HttpHandler {
        private LeaveApplicationModule app;

        ApplyHandler(LeaveApplicationModule app) { this.app = app; }

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            applyCors(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if ("POST".equals(exchange.getRequestMethod())) {
                try (BufferedReader reader = new BufferedReader(new InputStreamReader(exchange.getRequestBody()))) {
                    String body = reader.lines().collect(Collectors.joining("\n"));
                    LeaveRequestDTO request = gson.fromJson(body, LeaveRequestDTO.class);
                    String id = app.applyLeave(request);
                    byte[] responseBytes = gson.toJson(id).getBytes(java.nio.charset.StandardCharsets.UTF_8);
                    exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
                    exchange.sendResponseHeaders(200, responseBytes.length);
                    try (OutputStream os = exchange.getResponseBody()) {
                        os.write(responseBytes);
                    }
                }
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        }
    }

    static class ApproveHandler implements HttpHandler {
        private LeaveApprovalModule approval;

        ApproveHandler(LeaveApprovalModule approval) { this.approval = approval; }

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            applyCors(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if ("POST".equals(exchange.getRequestMethod())) {
                String path = exchange.getRequestURI().getPath();
                String id = path.substring(path.lastIndexOf('/') + 1);
                approval.approve(id);
                String response = gson.toJson("Approved");
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(200, response.length());
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(response.getBytes());
                }
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        }
    }

    static class BalanceHandler implements HttpHandler {
        private IEmployeeRepository empRepo;

        BalanceHandler(IEmployeeRepository empRepo) { this.empRepo = empRepo; }

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            applyCors(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if ("GET".equals(exchange.getRequestMethod())) {
                String query = exchange.getRequestURI().getQuery();
                String empId = query.split("=")[1];
                double balance = empRepo.getLeaveBalance(empId, "ANNUAL");
                String response = gson.toJson(balance);
                exchange.getResponseHeaders().set("Content-Type", "application/json");
                exchange.sendResponseHeaders(200, response.length());
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(response.getBytes());
                }
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        }
    }

    static class HistoryHandler implements HttpHandler {
        private ILeaveRecordRepository leaveRepo;

        HistoryHandler(ILeaveRecordRepository leaveRepo) { this.leaveRepo = leaveRepo; }

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            applyCors(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if ("GET".equals(exchange.getRequestMethod())) {
                String query = exchange.getRequestURI().getQuery();
                String empId = null;
                if (query != null) {
                    for (String param : query.split("&")) {
                        String[] pair = param.split("=");
                        if (pair.length == 2 && "empId".equals(pair[0])) {
                            empId = pair[1];
                        }
                    }
                }
                java.util.Collection<LeaveRequestDTO> allLeaves = ((DummyLeaveRepo) leaveRepo).db.values();
                java.util.List<LeaveRequestDTO> result;
                if (empId != null && !empId.isEmpty()) {
                    final String filterEmpId = empId;
                    result = allLeaves.stream()
                        .filter(l -> filterEmpId.equals(l.empID))
                        .collect(java.util.stream.Collectors.toList());
                } else {
                    result = new java.util.ArrayList<>(allLeaves);
                }
                byte[] responseBytes = gson.toJson(result).getBytes(java.nio.charset.StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
                exchange.sendResponseHeaders(200, responseBytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(responseBytes);
                }
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        }
    }

    static class PayrollStatusHandler implements HttpHandler {
        private final com.pesu.expensesubsystem.repository.LeaveRepository payroll;

        PayrollStatusHandler(com.pesu.expensesubsystem.repository.LeaveRepository payroll) {
            this.payroll = payroll;
        }

        @Override
        public void handle(HttpExchange exchange) throws IOException {
            applyCors(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            if ("GET".equals(exchange.getRequestMethod())) {
                String query = exchange.getRequestURI().getQuery();
                String empId = null;
                String date = null;
                if (query != null) {
                    for (String param : query.split("&")) {
                        String[] pair = param.split("=");
                        if (pair.length == 2) {
                            if ("empId".equals(pair[0])) empId = pair[1];
                            if ("date".equals(pair[0])) date = pair[1];
                        }
                    }
                }
                if (empId == null || empId.isEmpty()) {
                    String response = gson.toJson("Missing required query parameter: empId");
                    exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
                    exchange.sendResponseHeaders(400, response.length());
                    try (OutputStream os = exchange.getResponseBody()) {
                        os.write(response.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    }
                    return;
                }
                if (date == null || date.isEmpty()) {
                    date = LocalDate.now().toString();
                }
                boolean onLeave = payroll.isEmployeeOnLeave(empId, LocalDate.parse(date));
                int leaveDays = payroll.getLeaveDates(empId, LocalDate.parse(date), LocalDate.parse(date)).size();
                boolean workLeave = payroll.hasTravelAuthorization(empId, LocalDate.parse(date));

                HashMap<String, Object> result = new HashMap<>();
                result.put("empId", empId);
                result.put("date", date);
                result.put("onLeave", onLeave);
                result.put("leaveDays", leaveDays);
                result.put("workLeave", workLeave);

                byte[] responseBytes = gson.toJson(result).getBytes(java.nio.charset.StandardCharsets.UTF_8);
                exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
                exchange.sendResponseHeaders(200, responseBytes.length);
                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(responseBytes);
                }
            } else {
                exchange.sendResponseHeaders(405, -1);
            }
        }
    }
}
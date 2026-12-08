package com.shop.platform.controller;

import com.shop.platform.dto.AdminDtos.*;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;
import com.shop.platform.dto.OrderDtos.OrderDto;
import com.shop.platform.dto.OrderDtos.UpdateOrderStatusRequest;
import com.shop.platform.entity.ChannelType;
import com.shop.platform.entity.InquiryStatus;
import com.shop.platform.entity.Order;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.OrderRepository;
import com.shop.platform.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;
    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final InvoiceService invoiceService;
    private final FileStorageService fileStorageService;
    private final ContactService contactService;

    public AdminController(AdminService adminService,
                           OrderService orderService,
                           OrderRepository orderRepository,
                           InvoiceService invoiceService,
                           FileStorageService fileStorageService,
                           ContactService contactService) {
        this.adminService = adminService;
        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.invoiceService = invoiceService;
        this.fileStorageService = fileStorageService;
        this.contactService = contactService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsDto> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/inventory/low-stock")
    public ResponseEntity<List<LowStockItemDto>> getLowStock() {
        return ResponseEntity.ok(adminService.getLowStockItems());
    }

    @PutMapping("/inventory/stock")
    public ResponseEntity<Map<String, String>> updateStock(@Valid @RequestBody StockUpdateRequest request) {
        adminService.updateProductStock(request);
        return ResponseEntity.ok(Map.of("message", "Stock updated successfully"));
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserSummaryDto>> getUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PostMapping("/users/admins")
    public ResponseEntity<UserSummaryDto> createAdminUser(@Valid @RequestBody CreateAdminRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createAdminUser(request));
    }

    @GetMapping("/wholesale-buyers")
    public ResponseEntity<List<UserSummaryDto>> getWholesaleBuyers() {
        return ResponseEntity.ok(adminService.getWholesaleUsers());
    }

    @PutMapping("/wholesale-buyers/{userId}/approval")
    public ResponseEntity<UserSummaryDto> updateWholesaleApproval(
            @PathVariable Long userId,
            @Valid @RequestBody WholesaleApprovalRequest request) {
        return ResponseEntity.ok(adminService.updateWholesaleApproval(userId, request));
    }

    @GetMapping("/orders")
    public ResponseEntity<List<OrderDto>> getAllOrders(@RequestParam(required = false) ChannelType channel) {
        return ResponseEntity.ok(orderService.getAllOrdersAdmin(channel));
    }

    @PutMapping("/orders/{id}/status")
    public ResponseEntity<OrderDto> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateOrderStatusRequest request) {
        return ResponseEntity.ok(orderService.updateOrderStatus(id, request));
    }

    @GetMapping("/orders/{id}/invoice")
    public ResponseEntity<byte[]> generateInvoice(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        byte[] pdf = invoiceService.generateInvoicePdf(order);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"invoice-" + order.getOrderNumber() + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadImage(@RequestParam("file") MultipartFile file) {
        String url = fileStorageService.storeProductImage(file);
        return ResponseEntity.ok(Map.of("imageUrl", url));
    }

    @GetMapping("/inquiries")
    public ResponseEntity<List<ContactInquiryDto>> getInquiries() {
        return ResponseEntity.ok(contactService.getAllInquiries());
    }

    @PutMapping("/inquiries/{id}/status")
    public ResponseEntity<ContactInquiryDto> updateInquiryStatus(
            @PathVariable Long id,
            @RequestParam InquiryStatus status) {
        return ResponseEntity.ok(contactService.updateInquiryStatus(id, status));
    }
}

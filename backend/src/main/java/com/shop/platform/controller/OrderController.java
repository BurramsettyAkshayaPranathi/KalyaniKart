package com.shop.platform.controller;

import com.shop.platform.dto.OrderDtos.OrderDto;
import com.shop.platform.dto.OrderDtos.PlaceOrderRequest;
import com.shop.platform.entity.ChannelType;
import com.shop.platform.entity.Order;
import com.shop.platform.entity.Role;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.OrderRepository;
import com.shop.platform.security.AuthUserPrincipal;
import com.shop.platform.service.InvoiceService;
import com.shop.platform.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final InvoiceService invoiceService;

    public OrderController(OrderService orderService,
                           OrderRepository orderRepository,
                           InvoiceService invoiceService) {
        this.orderService = orderService;
        this.orderRepository = orderRepository;
        this.invoiceService = invoiceService;
    }

    @PostMapping
    public ResponseEntity<OrderDto> placeOrder(
            @Valid @RequestBody PlaceOrderRequest request,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.placeOrder(principal.getId(), request));
    }

    @GetMapping
    public ResponseEntity<List<OrderDto>> getMyOrders(
            @RequestParam(required = false) ChannelType channel,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        return ResponseEntity.ok(orderService.getUserOrders(principal.getId(), channel));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDto> getOrder(
            @PathVariable Long id,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        boolean isAdmin = principal.getRole() == Role.ADMIN;
        return ResponseEntity.ok(orderService.getUserOrderById(principal.getId(), id, isAdmin));
    }

    @GetMapping("/{id}/invoice")
    public ResponseEntity<byte[]> downloadInvoice(
            @PathVariable Long id,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        if (principal.getRole() != Role.ADMIN && !order.getUser().getId().equals(principal.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have permission to download this invoice.");
        }
        byte[] pdf = invoiceService.generateInvoicePdf(order);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"invoice-" + order.getOrderNumber() + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}

package com.shop.platform.service.impl;

import com.shop.platform.dto.OrderDtos.OrderDto;
import com.shop.platform.dto.OrderDtos.PlaceOrderRequest;
import com.shop.platform.dto.OrderDtos.UpdateOrderStatusRequest;
import com.shop.platform.entity.*;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.*;
import com.shop.platform.service.OrderService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final RetailProductRepository retailProductRepository;
    private final WholesaleProductRepository wholesaleProductRepository;

    public OrderServiceImpl(OrderRepository orderRepository,
                            CartItemRepository cartItemRepository,
                            UserRepository userRepository,
                            RetailProductRepository retailProductRepository,
                            WholesaleProductRepository wholesaleProductRepository) {
        this.orderRepository = orderRepository;
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.retailProductRepository = retailProductRepository;
        this.wholesaleProductRepository = wholesaleProductRepository;
    }

    @Override
    @Transactional
    public OrderDto placeOrder(Long userId, PlaceOrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        ChannelType channel = request.getChannel();
        if (channel == ChannelType.WHOLESALE) {
            if (user.getRole() != Role.ADMIN &&
                    (user.getRole() != Role.WHOLESALE_BUYER ||
                     user.getWholesaleApprovalStatus() != WholesaleApprovalStatus.APPROVED)) {
                throw new ApiException(HttpStatus.FORBIDDEN,
                        "Only admin-approved wholesale accounts can place wholesale orders.");
            }
        }

        List<CartItem> cartItems = cartItemRepository.findByUserIdAndChannelOrderByCreatedAtAsc(userId, channel);
        if (cartItems.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Your " + channel.name().toLowerCase() + " cart is empty.");
        }

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber(channel));
        order.setUser(user);
        order.setOrderType(channel);
        order.setShippingName(request.getShippingName().trim());
        order.setShippingPhone(request.getShippingPhone().trim());
        order.setShippingAddress(request.getShippingAddress().trim());
        order.setGstNumber(request.getGstNumber() != null && !request.getGstNumber().isBlank()
                ? request.getGstNumber().trim() : user.getGstNumber());
        order.setNotes(request.getNotes());

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal discountTotal = BigDecimal.ZERO;

        for (CartItem ci : cartItems) {
            OrderItem oi = new OrderItem();
            oi.setOrder(order);
            oi.setQuantity(ci.getQuantity());

            if (channel == ChannelType.RETAIL) {
                RetailProduct rp = retailProductRepository.findById(ci.getRetailProduct().getId())
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Retail product not found"));
                if (rp.getStockQuantity() < ci.getQuantity()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST,
                            "Insufficient stock for " + rp.getName() + " (available: " + rp.getStockQuantity() + ")");
                }
                BigDecimal line = rp.getRetailPrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
                oi.setRetailProduct(rp);
                oi.setProductName(rp.getName());
                oi.setUnitLabel(rp.getUnitLabel());
                oi.setUnitPrice(rp.getRetailPrice());
                oi.setDiscountAmount(BigDecimal.ZERO);
                oi.setLineTotal(line.setScale(2, RoundingMode.HALF_UP));
                subtotal = subtotal.add(line);
            } else {
                WholesaleProduct wp = wholesaleProductRepository.findById(ci.getWholesaleProduct().getId())
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Wholesale product not found"));
                if (ci.getQuantity() < wp.getMinOrderQuantity()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST,
                            "Minimum order quantity for " + wp.getName() + " is " + wp.getMinOrderQuantity());
                }
                if (wp.getStockQuantity() < ci.getQuantity()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST,
                            "Insufficient wholesale stock for " + wp.getName() + " (available: " + wp.getStockQuantity() + ")");
                }
                BigDecimal gross = wp.getWholesalePrice().multiply(BigDecimal.valueOf(ci.getQuantity()));
                BigDecimal disc = BigDecimal.ZERO;
                if (wp.getBulkDiscountThreshold() != null && wp.getBulkDiscountPercent() != null
                        && ci.getQuantity() >= wp.getBulkDiscountThreshold()
                        && wp.getBulkDiscountPercent().compareTo(BigDecimal.ZERO) > 0) {
                    disc = gross.multiply(wp.getBulkDiscountPercent())
                            .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                }
                BigDecimal line = gross.subtract(disc).setScale(2, RoundingMode.HALF_UP);
                oi.setWholesaleProduct(wp);
                oi.setProductName(wp.getName());
                oi.setUnitLabel(wp.getBulkUnit());
                oi.setUnitPrice(wp.getWholesalePrice());
                oi.setDiscountAmount(disc);
                oi.setLineTotal(line);
                subtotal = subtotal.add(gross);
                discountTotal = discountTotal.add(disc);
            }
            order.getItems().add(oi);
        }

        BigDecimal netSubtotal = subtotal.subtract(discountTotal).max(BigDecimal.ZERO);
        BigDecimal tax = netSubtotal.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = netSubtotal.add(tax).setScale(2, RoundingMode.HALF_UP);

        order.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        order.setDiscountAmount(discountTotal.setScale(2, RoundingMode.HALF_UP));
        order.setTaxAmount(tax);
        order.setTotalAmount(total);

        boolean instantPaid = request.getPaymentMethod() != PaymentMethod.CASH_ON_DELIVERY
                && request.getPaymentMethod() != PaymentMethod.BANK_TRANSFER;
        if (instantPaid) {
            order.setStatus(OrderStatus.CONFIRMED);
        } else {
            order.setStatus(OrderStatus.PENDING);
        }

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setAmount(total);
        if (instantPaid) {
            payment.setPaymentStatus(PaymentStatus.PAID);
            payment.setPaidAt(LocalDateTime.now());
            payment.setTransactionReference(request.getTransactionReference() != null && !request.getTransactionReference().isBlank()
                    ? request.getTransactionReference()
                    : "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        } else {
            payment.setPaymentStatus(PaymentStatus.PENDING);
            payment.setTransactionReference(request.getTransactionReference());
        }
        order.setPayment(payment);

        // Business logic: Stock is updated when orders are confirmed
        if (order.getStatus() == OrderStatus.CONFIRMED) {
            deductStock(order);
        }

        Order saved = orderRepository.save(order);
        cartItemRepository.deleteByUserIdAndChannel(userId, channel);
        return DtoMapper.toOrderDto(saved);
    }

    @Override
    public List<OrderDto> getUserOrders(Long userId, ChannelType channel) {
        List<Order> orders = channel != null
                ? orderRepository.findByUserIdAndOrderTypeOrderByCreatedAtDesc(userId, channel)
                : orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return orders.stream().map(DtoMapper::toOrderDto).toList();
    }

    @Override
    public OrderDto getUserOrderById(Long userId, Long orderId, boolean isAdmin) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));
        if (!isAdmin && !order.getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have access to this order.");
        }
        return DtoMapper.toOrderDto(order);
    }

    @Override
    public List<OrderDto> getAllOrdersAdmin(ChannelType channel) {
        List<Order> orders = channel != null
                ? orderRepository.findByOrderTypeOrderByCreatedAtDesc(channel)
                : orderRepository.findAllByOrderByCreatedAtDesc();
        return orders.stream().map(DtoMapper::toOrderDto).toList();
    }

    @Override
    @Transactional
    public OrderDto updateOrderStatus(Long orderId, UpdateOrderStatusRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found"));

        OrderStatus nextStatus = request.getStatus();
        if (nextStatus != OrderStatus.PENDING && nextStatus != OrderStatus.CANCELLED
                && !Boolean.TRUE.equals(order.getStockDeducted())) {
            deductStock(order);
        } else if (nextStatus == OrderStatus.CANCELLED && Boolean.TRUE.equals(order.getStockDeducted())) {
            restoreStock(order);
        }

        order.setStatus(nextStatus);
        if (order.getPayment() != null) {
            if (request.getPaymentStatus() != null) {
                order.getPayment().setPaymentStatus(request.getPaymentStatus());
                if (request.getPaymentStatus() == PaymentStatus.PAID && order.getPayment().getPaidAt() == null) {
                    order.getPayment().setPaidAt(LocalDateTime.now());
                }
            } else if (nextStatus == OrderStatus.DELIVERED && order.getPayment().getPaymentStatus() == PaymentStatus.PENDING) {
                order.getPayment().setPaymentStatus(PaymentStatus.PAID);
                order.getPayment().setPaidAt(LocalDateTime.now());
            }
        }

        return DtoMapper.toOrderDto(orderRepository.save(order));
    }

    private void deductStock(Order order) {
        for (OrderItem item : order.getItems()) {
            if (order.getOrderType() == ChannelType.RETAIL && item.getRetailProduct() != null) {
                RetailProduct rp = retailProductRepository.findById(item.getRetailProduct().getId())
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Retail product missing"));
                if (rp.getStockQuantity() < item.getQuantity()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST,
                            "Insufficient stock to confirm order for " + rp.getName());
                }
                rp.setStockQuantity(rp.getStockQuantity() - item.getQuantity());
                retailProductRepository.save(rp);
            } else if (order.getOrderType() == ChannelType.WHOLESALE && item.getWholesaleProduct() != null) {
                WholesaleProduct wp = wholesaleProductRepository.findById(item.getWholesaleProduct().getId())
                        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Wholesale product missing"));
                if (wp.getStockQuantity() < item.getQuantity()) {
                    throw new ApiException(HttpStatus.BAD_REQUEST,
                            "Insufficient wholesale stock to confirm order for " + wp.getName());
                }
                wp.setStockQuantity(wp.getStockQuantity() - item.getQuantity());
                wholesaleProductRepository.save(wp);
            }
        }
        order.setStockDeducted(true);
    }

    private void restoreStock(Order order) {
        for (OrderItem item : order.getItems()) {
            if (order.getOrderType() == ChannelType.RETAIL && item.getRetailProduct() != null) {
                retailProductRepository.findById(item.getRetailProduct().getId()).ifPresent(rp -> {
                    rp.setStockQuantity(rp.getStockQuantity() + item.getQuantity());
                    retailProductRepository.save(rp);
                });
            } else if (order.getOrderType() == ChannelType.WHOLESALE && item.getWholesaleProduct() != null) {
                wholesaleProductRepository.findById(item.getWholesaleProduct().getId()).ifPresent(wp -> {
                    wp.setStockQuantity(wp.getStockQuantity() + item.getQuantity());
                    wholesaleProductRepository.save(wp);
                });
            }
        }
        order.setStockDeducted(false);
    }

    private String generateOrderNumber(ChannelType channel) {
        String prefix = channel == ChannelType.WHOLESALE ? "WHL" : "RTL";
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randPart = UUID.randomUUID().toString().substring(0, 5).toUpperCase();
        return prefix + "-" + datePart + "-" + randPart;
    }
}

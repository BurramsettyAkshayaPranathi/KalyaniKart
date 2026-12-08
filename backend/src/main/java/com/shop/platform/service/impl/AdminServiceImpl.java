package com.shop.platform.service.impl;

import com.shop.platform.dto.AdminDtos.*;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;
import com.shop.platform.entity.*;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.*;
import com.shop.platform.service.AdminAccountService;
import com.shop.platform.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class AdminServiceImpl implements AdminService {

    private final RetailProductRepository retailProductRepository;
    private final WholesaleProductRepository wholesaleProductRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final AdminAccountService adminAccountService;

    public AdminServiceImpl(RetailProductRepository retailProductRepository,
                            WholesaleProductRepository wholesaleProductRepository,
                            UserRepository userRepository,
                            OrderRepository orderRepository,
                            AdminAccountService adminAccountService) {
        this.retailProductRepository = retailProductRepository;
        this.wholesaleProductRepository = wholesaleProductRepository;
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.adminAccountService = adminAccountService;
    }

    @Override
    public DashboardStatsDto getDashboardStats() {
        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalRetailProducts(retailProductRepository.count());
        stats.setTotalWholesaleProducts(wholesaleProductRepository.count());
        stats.setTotalCustomers(userRepository.countByRole(Role.CUSTOMER));
        stats.setApprovedWholesaleBuyers(
                userRepository.countByRoleAndWholesaleApprovalStatus(Role.WHOLESALE_BUYER, WholesaleApprovalStatus.APPROVED));
        stats.setPendingWholesaleApprovals(
                userRepository.countByRoleAndWholesaleApprovalStatus(Role.WHOLESALE_BUYER, WholesaleApprovalStatus.PENDING));
        stats.setTotalRetailOrders(orderRepository.countByOrderType(ChannelType.RETAIL));
        stats.setTotalWholesaleOrders(orderRepository.countByOrderType(ChannelType.WHOLESALE));
        stats.setPendingOrders(orderRepository.countByStatus(OrderStatus.PENDING));

        List<Order> nonCancelled = orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .toList();

        BigDecimal retailRev = nonCancelled.stream()
                .filter(o -> o.getOrderType() == ChannelType.RETAIL)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal wholesaleRev = nonCancelled.stream()
                .filter(o -> o.getOrderType() == ChannelType.WHOLESALE)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        stats.setRetailRevenue(retailRev);
        stats.setWholesaleRevenue(wholesaleRev);
        stats.setTotalRevenue(retailRev.add(wholesaleRev));

        List<LowStockItemDto> lowStock = getLowStockItems();
        stats.setLowStockCount((long) lowStock.size());
        stats.setLowStockItems(lowStock);

        stats.setDailySales(buildDailySales(nonCancelled));
        stats.setWeeklySales(buildWeeklySales(nonCancelled));
        stats.setMonthlySales(buildMonthlySales(nonCancelled));

        return stats;
    }

    @Override
    public List<LowStockItemDto> getLowStockItems() {
        LocalDateTime since30Days = LocalDateTime.now().minusDays(30);
        List<Order> recentOrders = orderRepository.findByStatusNotAndCreatedAtAfterOrderByCreatedAtAsc(
                OrderStatus.CANCELLED, since30Days);

        Map<Long, Integer> retailSold30d = new HashMap<>();
        Map<Long, Integer> wholesaleSold30d = new HashMap<>();

        for (Order o : recentOrders) {
            for (OrderItem oi : o.getItems()) {
                if (oi.getRetailProduct() != null) {
                    retailSold30d.merge(oi.getRetailProduct().getId(), oi.getQuantity(), Integer::sum);
                } else if (oi.getWholesaleProduct() != null) {
                    wholesaleSold30d.merge(oi.getWholesaleProduct().getId(), oi.getQuantity(), Integer::sum);
                }
            }
        }

        List<LowStockItemDto> items = new ArrayList<>();
        for (RetailProduct rp : retailProductRepository.findLowStockProducts()) {
            LowStockItemDto dto = new LowStockItemDto();
            dto.setChannel(ChannelType.RETAIL);
            dto.setProductId(rp.getId());
            dto.setSku(rp.getSku());
            dto.setName(rp.getName());
            dto.setCategoryName(rp.getCategory().getName());
            dto.setUnitLabel(rp.getUnitLabel());
            dto.setStockQuantity(rp.getStockQuantity());
            dto.setLowStockThreshold(rp.getLowStockThreshold());
            dto.setUnitsSoldLast30Days(retailSold30d.getOrDefault(rp.getId(), 0));
            items.add(dto);
        }
        for (WholesaleProduct wp : wholesaleProductRepository.findLowStockProducts()) {
            LowStockItemDto dto = new LowStockItemDto();
            dto.setChannel(ChannelType.WHOLESALE);
            dto.setProductId(wp.getId());
            dto.setSku(wp.getSku());
            dto.setName(wp.getName());
            dto.setCategoryName(wp.getCategory().getName());
            dto.setUnitLabel(wp.getBulkUnit());
            dto.setStockQuantity(wp.getStockQuantity());
            dto.setLowStockThreshold(wp.getLowStockThreshold());
            dto.setUnitsSoldLast30Days(wholesaleSold30d.getOrDefault(wp.getId(), 0));
            items.add(dto);
        }
        return items;
    }

    @Override
    @Transactional
    public void updateProductStock(StockUpdateRequest request) {
        if (request.getChannel() == ChannelType.RETAIL) {
            RetailProduct rp = retailProductRepository.findById(request.getProductId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Retail product not found"));
            rp.setStockQuantity(request.getStockQuantity());
            if (request.getLowStockThreshold() != null) {
                rp.setLowStockThreshold(request.getLowStockThreshold());
            }
            retailProductRepository.save(rp);
        } else {
            WholesaleProduct wp = wholesaleProductRepository.findById(request.getProductId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Wholesale product not found"));
            wp.setStockQuantity(request.getStockQuantity());
            if (request.getLowStockThreshold() != null) {
                wp.setLowStockThreshold(request.getLowStockThreshold());
            }
            wholesaleProductRepository.save(wp);
        }
    }

    @Override
    public List<UserSummaryDto> getAllUsers() {
        return userRepository.findAll().stream()
                .sorted(Comparator.comparing(User::getCreatedAt).reversed())
                .map(DtoMapper::toUserSummary)
                .toList();
    }

    @Override
    public UserSummaryDto createAdminUser(CreateAdminRequest request) {
        return adminAccountService.createAdmin(request);
    }

    @Override
    public List<UserSummaryDto> getWholesaleUsers() {
        return userRepository.findByRoleOrderByCreatedAtDesc(Role.WHOLESALE_BUYER).stream()
                .map(DtoMapper::toUserSummary)
                .toList();
    }

    @Override
    @Transactional
    public UserSummaryDto updateWholesaleApproval(Long userId, WholesaleApprovalRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        if (user.getRole() != Role.WHOLESALE_BUYER) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "User is not registered as a wholesale buyer.");
        }
        user.setWholesaleApprovalStatus(request.getStatus());
        return DtoMapper.toUserSummary(userRepository.save(user));
    }

    private List<SalesBucketDto> buildDailySales(List<Order> orders) {
        LocalDate today = LocalDate.now();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM");
        List<SalesBucketDto> buckets = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            List<Order> dayOrders = orders.stream()
                    .filter(o -> o.getCreatedAt() != null && o.getCreatedAt().toLocalDate().equals(day))
                    .toList();
            buckets.add(toBucket(day.format(fmt), dayOrders));
        }
        return buckets;
    }

    private List<SalesBucketDto> buildWeeklySales(List<Order> orders) {
        LocalDate today = LocalDate.now();
        List<SalesBucketDto> buckets = new ArrayList<>();
        for (int w = 3; w >= 0; w--) {
            LocalDate end = today.minusDays((long) w * 7);
            LocalDate start = end.minusDays(6);
            String label = start.format(DateTimeFormatter.ofPattern("dd MMM")) + "-" + end.format(DateTimeFormatter.ofPattern("dd MMM"));
            List<Order> weekOrders = orders.stream()
                    .filter(o -> o.getCreatedAt() != null)
                    .filter(o -> {
                        LocalDate d = o.getCreatedAt().toLocalDate();
                        return !d.isBefore(start) && !d.isAfter(end);
                    })
                    .toList();
            buckets.add(toBucket(label, weekOrders));
        }
        return buckets;
    }

    private List<SalesBucketDto> buildMonthlySales(List<Order> orders) {
        YearMonth current = YearMonth.now();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM yyyy");
        List<SalesBucketDto> buckets = new ArrayList<>();
        for (int m = 5; m >= 0; m--) {
            YearMonth ym = current.minusMonths(m);
            List<Order> monthOrders = orders.stream()
                    .filter(o -> o.getCreatedAt() != null && YearMonth.from(o.getCreatedAt()).equals(ym))
                    .toList();
            buckets.add(toBucket(ym.format(fmt), monthOrders));
        }
        return buckets;
    }

    private SalesBucketDto toBucket(String label, List<Order> orders) {
        BigDecimal retail = orders.stream()
                .filter(o -> o.getOrderType() == ChannelType.RETAIL)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal wholesale = orders.stream()
                .filter(o -> o.getOrderType() == ChannelType.WHOLESALE)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        SalesBucketDto b = new SalesBucketDto();
        b.setLabel(label);
        b.setRetailRevenue(retail);
        b.setWholesaleRevenue(wholesale);
        b.setTotalRevenue(retail.add(wholesale));
        b.setOrderCount((long) orders.size());
        return b;
    }
}

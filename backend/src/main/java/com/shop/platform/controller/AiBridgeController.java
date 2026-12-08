package com.shop.platform.controller;

import com.shop.platform.dto.AdminDtos.DashboardStatsDto;
import com.shop.platform.dto.AdminDtos.LowStockItemDto;
import com.shop.platform.dto.CatalogDtos.RetailProductDto;
import com.shop.platform.dto.CatalogDtos.WholesaleProductDto;
import com.shop.platform.entity.ChannelType;
import com.shop.platform.entity.Order;
import com.shop.platform.entity.OrderItem;
import com.shop.platform.entity.OrderStatus;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.OrderRepository;
import com.shop.platform.service.AdminService;
import com.shop.platform.service.RetailProductService;
import com.shop.platform.service.WholesaleProductService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

@RestController
@RequestMapping("/api/ai-bridge")
public class AiBridgeController {

    @Value("${app.ai.service-key}")
    private String aiServiceKey;

    private final AdminService adminService;
    private final RetailProductService retailProductService;
    private final WholesaleProductService wholesaleProductService;
    private final OrderRepository orderRepository;

    public AiBridgeController(AdminService adminService,
                              RetailProductService retailProductService,
                              WholesaleProductService wholesaleProductService,
                              OrderRepository orderRepository) {
        this.adminService = adminService;
        this.retailProductService = retailProductService;
        this.wholesaleProductService = wholesaleProductService;
        this.orderRepository = orderRepository;
    }

    private void verifyServiceKey(String headerKey) {
        if (aiServiceKey == null || aiServiceKey.isBlank() || headerKey == null
                || !MessageDigest.isEqual(
                        aiServiceKey.getBytes(StandardCharsets.UTF_8),
                        headerKey.getBytes(StandardCharsets.UTF_8))) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid AI bridge service key.");
        }
    }

    @GetMapping("/inventory/analysis")
    public ResponseEntity<Map<String, Object>> getInventoryAnalysis(
            @RequestHeader(value = "X-AI-Service-Key", required = false) String key) {
        verifyServiceKey(key);
        DashboardStatsDto stats = adminService.getDashboardStats();
        List<LowStockItemDto> lowStock = adminService.getLowStockItems();
        List<RetailProductDto> retail = retailProductService.getAllProductsAdmin();
        List<WholesaleProductDto> wholesale = wholesaleProductService.getAllProductsAdmin();

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("lowStockItems", lowStock);
        payload.put("totalRetailProducts", retail.size());
        payload.put("totalWholesaleProducts", wholesale.size());
        payload.put("retailRevenue", stats.getRetailRevenue());
        payload.put("wholesaleRevenue", stats.getWholesaleRevenue());
        payload.put("retailProducts", retail);
        payload.put("wholesaleProducts", wholesale);
        return ResponseEntity.ok(payload);
    }

    @GetMapping("/recommendations/co-purchase")
    public ResponseEntity<Map<String, Object>> getCoPurchaseSignals(
            @RequestHeader(value = "X-AI-Service-Key", required = false) String key,
            @RequestParam(defaultValue = "RETAIL") ChannelType channel) {
        verifyServiceKey(key);
        List<Order> orders = orderRepository.findByOrderTypeOrderByCreatedAtDesc(channel).stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .toList();

        Map<Long, Integer> popularity = new HashMap<>();
        Map<String, Integer> pairCounts = new HashMap<>();

        for (Order o : orders) {
            List<Long> ids = new ArrayList<>();
            for (OrderItem oi : o.getItems()) {
                Long pid = channel == ChannelType.RETAIL
                        ? (oi.getRetailProduct() != null ? oi.getRetailProduct().getId() : null)
                        : (oi.getWholesaleProduct() != null ? oi.getWholesaleProduct().getId() : null);
                if (pid != null) {
                    popularity.merge(pid, oi.getQuantity(), Integer::sum);
                    ids.add(pid);
                }
            }
            for (int i = 0; i < ids.size(); i++) {
                for (int j = i + 1; j < ids.size(); j++) {
                    long a = Math.min(ids.get(i), ids.get(j));
                    long b = Math.max(ids.get(i), ids.get(j));
                    pairCounts.merge(a + ":" + b, 1, Integer::sum);
                }
            }
        }

        return ResponseEntity.ok(Map.of(
                "channel", channel.name(),
                "productPopularity", popularity,
                "coPurchasePairs", pairCounts
        ));
    }
}

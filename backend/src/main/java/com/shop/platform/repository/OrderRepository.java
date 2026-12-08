package com.shop.platform.repository;

import com.shop.platform.entity.ChannelType;
import com.shop.platform.entity.Order;
import com.shop.platform.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findByUserIdAndOrderTypeOrderByCreatedAtDesc(Long userId, ChannelType orderType);
    List<Order> findAllByOrderByCreatedAtDesc();
    List<Order> findByOrderTypeOrderByCreatedAtDesc(ChannelType orderType);
    List<Order> findByStatusNotAndCreatedAtAfterOrderByCreatedAtAsc(OrderStatus excludedStatus, LocalDateTime after);
    long countByOrderType(ChannelType orderType);
    long countByStatus(OrderStatus status);
}

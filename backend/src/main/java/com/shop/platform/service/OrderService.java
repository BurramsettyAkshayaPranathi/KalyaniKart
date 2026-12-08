package com.shop.platform.service;

import com.shop.platform.dto.OrderDtos.OrderDto;
import com.shop.platform.dto.OrderDtos.PlaceOrderRequest;
import com.shop.platform.dto.OrderDtos.UpdateOrderStatusRequest;
import com.shop.platform.entity.ChannelType;

import java.util.List;

public interface OrderService {
    OrderDto placeOrder(Long userId, PlaceOrderRequest request);
    List<OrderDto> getUserOrders(Long userId, ChannelType channel);
    OrderDto getUserOrderById(Long userId, Long orderId, boolean isAdmin);
    List<OrderDto> getAllOrdersAdmin(ChannelType channel);
    OrderDto updateOrderStatus(Long orderId, UpdateOrderStatusRequest request);
}

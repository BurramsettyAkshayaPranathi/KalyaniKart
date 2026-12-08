package com.shop.platform.repository;

import com.shop.platform.entity.CartItem;
import com.shop.platform.entity.ChannelType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserIdOrderByCreatedAtAsc(Long userId);
    List<CartItem> findByUserIdAndChannelOrderByCreatedAtAsc(Long userId, ChannelType channel);
    Optional<CartItem> findByUserIdAndChannelAndRetailProductId(Long userId, ChannelType channel, Long retailProductId);
    Optional<CartItem> findByUserIdAndChannelAndWholesaleProductId(Long userId, ChannelType channel, Long wholesaleProductId);
    void deleteByUserIdAndChannel(Long userId, ChannelType channel);
}

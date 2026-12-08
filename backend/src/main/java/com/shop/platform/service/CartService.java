package com.shop.platform.service;

import com.shop.platform.dto.CartDtos.AddToCartRequest;
import com.shop.platform.dto.CartDtos.CartSummaryDto;
import com.shop.platform.dto.CartDtos.UpdateCartItemRequest;
import com.shop.platform.entity.ChannelType;

public interface CartService {
    CartSummaryDto getCart(Long userId, ChannelType channel);
    CartSummaryDto addToCart(Long userId, AddToCartRequest request);
    CartSummaryDto updateCartItem(Long userId, Long itemId, UpdateCartItemRequest request);
    CartSummaryDto removeCartItem(Long userId, Long itemId);
    void clearCart(Long userId, ChannelType channel);
}

package com.shop.platform.controller;

import com.shop.platform.dto.CartDtos.AddToCartRequest;
import com.shop.platform.dto.CartDtos.CartSummaryDto;
import com.shop.platform.dto.CartDtos.UpdateCartItemRequest;
import com.shop.platform.entity.ChannelType;
import com.shop.platform.security.AuthUserPrincipal;
import com.shop.platform.service.CartService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public ResponseEntity<CartSummaryDto> getCart(
            @RequestParam(defaultValue = "RETAIL") ChannelType channel,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        return ResponseEntity.ok(cartService.getCart(principal.getId(), channel));
    }

    @PostMapping("/items")
    public ResponseEntity<CartSummaryDto> addToCart(
            @Valid @RequestBody AddToCartRequest request,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        return ResponseEntity.ok(cartService.addToCart(principal.getId(), request));
    }

    @PutMapping("/items/{itemId}")
    public ResponseEntity<CartSummaryDto> updateCartItem(
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        return ResponseEntity.ok(cartService.updateCartItem(principal.getId(), itemId, request));
    }

    @DeleteMapping("/items/{itemId}")
    public ResponseEntity<CartSummaryDto> removeCartItem(
            @PathVariable Long itemId,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        return ResponseEntity.ok(cartService.removeCartItem(principal.getId(), itemId));
    }

    @DeleteMapping
    public ResponseEntity<Void> clearCart(
            @RequestParam(defaultValue = "RETAIL") ChannelType channel,
            @AuthenticationPrincipal AuthUserPrincipal principal) {
        cartService.clearCart(principal.getId(), channel);
        return ResponseEntity.noContent().build();
    }
}

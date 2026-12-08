package com.shop.platform.service.impl;

import com.shop.platform.dto.CartDtos.*;
import com.shop.platform.entity.*;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.CartItemRepository;
import com.shop.platform.repository.RetailProductRepository;
import com.shop.platform.repository.UserRepository;
import com.shop.platform.repository.WholesaleProductRepository;
import com.shop.platform.service.CartService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
public class CartServiceImpl implements CartService {

    private final CartItemRepository cartItemRepository;
    private final UserRepository userRepository;
    private final RetailProductRepository retailProductRepository;
    private final WholesaleProductRepository wholesaleProductRepository;

    public CartServiceImpl(CartItemRepository cartItemRepository,
                           UserRepository userRepository,
                           RetailProductRepository retailProductRepository,
                           WholesaleProductRepository wholesaleProductRepository) {
        this.cartItemRepository = cartItemRepository;
        this.userRepository = userRepository;
        this.retailProductRepository = retailProductRepository;
        this.wholesaleProductRepository = wholesaleProductRepository;
    }

    @Override
    public CartSummaryDto getCart(Long userId, ChannelType channel) {
        if (channel == ChannelType.WHOLESALE) {
            User user = loadUser(userId);
            ensureWholesaleAuthorized(user);
        }
        List<CartItem> items = cartItemRepository.findByUserIdAndChannelOrderByCreatedAtAsc(userId, channel);
        return buildSummary(channel, items);
    }

    @Override
    @Transactional
    public CartSummaryDto addToCart(Long userId, AddToCartRequest request) {
        User user = loadUser(userId);
        if (request.getChannel() == ChannelType.RETAIL) {
            RetailProduct product = retailProductRepository.findById(request.getProductId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Retail product not found"));
            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Product is currently unavailable.");
            }
            CartItem item = cartItemRepository
                    .findByUserIdAndChannelAndRetailProductId(userId, ChannelType.RETAIL, product.getId())
                    .orElse(null);
            int newQty = (item != null ? item.getQuantity() : 0) + request.getQuantity();
            if (newQty > product.getStockQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Only " + product.getStockQuantity() + " units available for " + product.getName());
            }
            if (item == null) {
                item = new CartItem();
                item.setUser(user);
                item.setChannel(ChannelType.RETAIL);
                item.setRetailProduct(product);
            }
            item.setQuantity(newQty);
            cartItemRepository.save(item);
        } else {
            ensureWholesaleAuthorized(user);
            WholesaleProduct product = wholesaleProductRepository.findById(request.getProductId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Wholesale product not found"));
            if (!Boolean.TRUE.equals(product.getActive())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Wholesale product is currently unavailable.");
            }
            CartItem item = cartItemRepository
                    .findByUserIdAndChannelAndWholesaleProductId(userId, ChannelType.WHOLESALE, product.getId())
                    .orElse(null);
            int newQty = (item != null ? item.getQuantity() : 0) + request.getQuantity();
            if (newQty < product.getMinOrderQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Minimum order quantity for " + product.getName() + " is " + product.getMinOrderQuantity() + " " + product.getBulkUnit());
            }
            if (newQty > product.getStockQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Only " + product.getStockQuantity() + " units available for " + product.getName());
            }
            if (item == null) {
                item = new CartItem();
                item.setUser(user);
                item.setChannel(ChannelType.WHOLESALE);
                item.setWholesaleProduct(product);
            }
            item.setQuantity(newQty);
            cartItemRepository.save(item);
        }

        return getCart(userId, request.getChannel());
    }

    @Override
    @Transactional
    public CartSummaryDto updateCartItem(Long userId, Long itemId, UpdateCartItemRequest request) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart item not found"));
        if (!item.getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot modify another user's cart.");
        }

        int qty = request.getQuantity();
        if (item.getChannel() == ChannelType.RETAIL && item.getRetailProduct() != null) {
            if (qty > item.getRetailProduct().getStockQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Only " + item.getRetailProduct().getStockQuantity() + " units available.");
            }
        } else if (item.getChannel() == ChannelType.WHOLESALE && item.getWholesaleProduct() != null) {
            ensureWholesaleAuthorized(item.getUser());
            WholesaleProduct wp = item.getWholesaleProduct();
            if (qty < wp.getMinOrderQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Minimum order quantity is " + wp.getMinOrderQuantity() + " for " + wp.getName());
            }
            if (qty > wp.getStockQuantity()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Only " + wp.getStockQuantity() + " units available.");
            }
        }

        item.setQuantity(qty);
        cartItemRepository.save(item);
        return getCart(userId, item.getChannel());
    }

    @Override
    @Transactional
    public CartSummaryDto removeCartItem(Long userId, Long itemId) {
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Cart item not found"));
        if (!item.getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You cannot remove another user's cart item.");
        }
        ChannelType channel = item.getChannel();
        cartItemRepository.delete(item);
        return getCart(userId, channel);
    }

    @Override
    @Transactional
    public void clearCart(Long userId, ChannelType channel) {
        cartItemRepository.deleteByUserIdAndChannel(userId, channel);
    }

    private User loadUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private void ensureWholesaleAuthorized(User user) {
        if (user.getRole() == Role.ADMIN) {
            return;
        }
        if (user.getRole() != Role.WHOLESALE_BUYER ||
                user.getWholesaleApprovalStatus() != WholesaleApprovalStatus.APPROVED) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Approved wholesale account required to access wholesale cart and ordering.");
        }
    }

    private CartSummaryDto buildSummary(ChannelType channel, List<CartItem> items) {
        List<CartItemDto> dtos = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal totalDiscount = BigDecimal.ZERO;
        int totalUnits = 0;

        for (CartItem item : items) {
            CartItemDto dto = new CartItemDto();
            dto.setId(item.getId());
            dto.setChannel(channel);
            dto.setQuantity(item.getQuantity());
            totalUnits += item.getQuantity();

            if (channel == ChannelType.RETAIL && item.getRetailProduct() != null) {
                RetailProduct rp = item.getRetailProduct();
                dto.setProductId(rp.getId());
                dto.setProductName(rp.getName());
                dto.setUnitLabel(rp.getUnitLabel());
                dto.setImageUrl(rp.getImageUrl());
                dto.setUnitPrice(rp.getRetailPrice());
                dto.setMinOrderQuantity(1);
                dto.setStockAvailable(rp.getStockQuantity());
                BigDecimal lineSubtotal = rp.getRetailPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
                BigDecimal mrpDiff = rp.getMrp().subtract(rp.getRetailPrice()).max(BigDecimal.ZERO)
                        .multiply(BigDecimal.valueOf(item.getQuantity()));
                dto.setDiscountPercent(BigDecimal.ZERO);
                dto.setDiscountAmount(mrpDiff.setScale(2, RoundingMode.HALF_UP));
                dto.setLineTotal(lineSubtotal.setScale(2, RoundingMode.HALF_UP));
                subtotal = subtotal.add(lineSubtotal);
            } else if (channel == ChannelType.WHOLESALE && item.getWholesaleProduct() != null) {
                WholesaleProduct wp = item.getWholesaleProduct();
                dto.setProductId(wp.getId());
                dto.setProductName(wp.getName());
                dto.setUnitLabel(wp.getBulkUnit());
                dto.setImageUrl(wp.getImageUrl());
                dto.setUnitPrice(wp.getWholesalePrice());
                dto.setMinOrderQuantity(wp.getMinOrderQuantity());
                dto.setStockAvailable(wp.getStockQuantity());

                BigDecimal gross = wp.getWholesalePrice().multiply(BigDecimal.valueOf(item.getQuantity()));
                BigDecimal discPct = BigDecimal.ZERO;
                BigDecimal discAmt = BigDecimal.ZERO;
                if (wp.getBulkDiscountThreshold() != null
                        && wp.getBulkDiscountPercent() != null
                        && item.getQuantity() >= wp.getBulkDiscountThreshold()
                        && wp.getBulkDiscountPercent().compareTo(BigDecimal.ZERO) > 0) {
                    discPct = wp.getBulkDiscountPercent();
                    discAmt = gross.multiply(discPct).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                }
                BigDecimal lineTotal = gross.subtract(discAmt).setScale(2, RoundingMode.HALF_UP);
                dto.setDiscountPercent(discPct);
                dto.setDiscountAmount(discAmt);
                dto.setLineTotal(lineTotal);
                subtotal = subtotal.add(gross);
                totalDiscount = totalDiscount.add(discAmt);
            }
            dtos.add(dto);
        }

        BigDecimal netSubtotal = subtotal.subtract(totalDiscount).max(BigDecimal.ZERO);
        // 5% GST on packaged/wholesale provisions for invoice clarity
        BigDecimal taxRate = channel == ChannelType.WHOLESALE ? new BigDecimal("0.05") : new BigDecimal("0.05");
        BigDecimal tax = netSubtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = netSubtotal.add(tax).setScale(2, RoundingMode.HALF_UP);

        CartSummaryDto summary = new CartSummaryDto();
        summary.setChannel(channel);
        summary.setItems(dtos);
        summary.setTotalItems(totalUnits);
        summary.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        summary.setDiscountAmount(totalDiscount.setScale(2, RoundingMode.HALF_UP));
        summary.setTaxAmount(tax);
        summary.setTotalAmount(total);
        return summary;
    }
}

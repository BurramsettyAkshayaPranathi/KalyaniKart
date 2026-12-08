package com.shop.platform.service.impl;

import com.shop.platform.dto.AdminDtos.ContactInquiryDto;
import com.shop.platform.dto.AuthDtos.UserSummaryDto;
import com.shop.platform.dto.CatalogDtos.CategoryDto;
import com.shop.platform.dto.CatalogDtos.RetailProductDto;
import com.shop.platform.dto.CatalogDtos.WholesaleProductDto;
import com.shop.platform.dto.OrderDtos.OrderDto;
import com.shop.platform.dto.OrderDtos.OrderItemDto;
import com.shop.platform.dto.OrderDtos.PaymentDto;
import com.shop.platform.entity.*;

import java.util.List;

public final class DtoMapper {

    private DtoMapper() {}

    public static UserSummaryDto toUserSummary(User user) {
        UserSummaryDto dto = new UserSummaryDto();
        dto.setId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setAddress(user.getAddress());
        dto.setRole(user.getRole());
        dto.setWholesaleApprovalStatus(user.getWholesaleApprovalStatus());
        dto.setBusinessName(user.getBusinessName());
        dto.setGstNumber(user.getGstNumber());
        dto.setBusinessAddress(user.getBusinessAddress());
        dto.setActive(user.getActive());
        dto.setCreatedAt(user.getCreatedAt() != null ? user.getCreatedAt().toString() : null);
        return dto;
    }

    public static CategoryDto toCategoryDto(Category c) {
        CategoryDto dto = new CategoryDto();
        dto.setId(c.getId());
        dto.setName(c.getName());
        dto.setSlug(c.getSlug());
        dto.setChannel(c.getChannel());
        dto.setDescription(c.getDescription());
        dto.setImageUrl(c.getImageUrl());
        dto.setActive(c.getActive());
        return dto;
    }

    public static RetailProductDto toRetailProductDto(RetailProduct p) {
        RetailProductDto dto = new RetailProductDto();
        dto.setId(p.getId());
        dto.setCategoryId(p.getCategory().getId());
        dto.setCategoryName(p.getCategory().getName());
        dto.setSku(p.getSku());
        dto.setName(p.getName());
        dto.setDescription(p.getDescription());
        dto.setUnitLabel(p.getUnitLabel());
        dto.setMrp(p.getMrp());
        dto.setRetailPrice(p.getRetailPrice());
        dto.setOfferLabel(p.getOfferLabel());
        dto.setStockQuantity(p.getStockQuantity());
        dto.setLowStockThreshold(p.getLowStockThreshold());
        dto.setLowStock(p.getStockQuantity() <= p.getLowStockThreshold());
        dto.setInStock(p.getStockQuantity() > 0);
        dto.setImageUrl(p.getImageUrl());
        dto.setFeatured(p.getFeatured());
        dto.setActive(p.getActive());
        return dto;
    }

    public static WholesaleProductDto toWholesaleProductDto(WholesaleProduct p, boolean showPrices) {
        WholesaleProductDto dto = new WholesaleProductDto();
        dto.setId(p.getId());
        dto.setCategoryId(p.getCategory().getId());
        dto.setCategoryName(p.getCategory().getName());
        dto.setSku(p.getSku());
        dto.setName(p.getName());
        dto.setDescription(p.getDescription());
        dto.setBulkUnit(p.getBulkUnit());
        dto.setPriceVisible(showPrices);
        dto.setWholesalePrice(showPrices ? p.getWholesalePrice() : null);
        dto.setMinOrderQuantity(p.getMinOrderQuantity());
        dto.setBulkDiscountThreshold(p.getBulkDiscountThreshold());
        dto.setBulkDiscountPercent(showPrices ? p.getBulkDiscountPercent() : null);
        dto.setStockQuantity(p.getStockQuantity());
        dto.setLowStockThreshold(p.getLowStockThreshold());
        dto.setLowStock(p.getStockQuantity() <= p.getLowStockThreshold());
        dto.setInStock(p.getStockQuantity() > 0);
        dto.setImageUrl(p.getImageUrl());
        dto.setFeatured(p.getFeatured());
        dto.setActive(p.getActive());
        return dto;
    }

    public static OrderDto toOrderDto(Order order) {
        OrderDto dto = new OrderDto();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setUserId(order.getUser().getId());
        dto.setCustomerName(order.getUser().getFullName());
        dto.setCustomerEmail(order.getUser().getEmail());
        dto.setBusinessName(order.getUser().getBusinessName());
        dto.setOrderType(order.getOrderType());
        dto.setStatus(order.getStatus());
        dto.setSubtotal(order.getSubtotal());
        dto.setDiscountAmount(order.getDiscountAmount());
        dto.setTaxAmount(order.getTaxAmount());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setShippingName(order.getShippingName());
        dto.setShippingPhone(order.getShippingPhone());
        dto.setShippingAddress(order.getShippingAddress());
        dto.setGstNumber(order.getGstNumber());
        dto.setNotes(order.getNotes());
        dto.setStockDeducted(order.getStockDeducted());
        dto.setCreatedAt(order.getCreatedAt() != null ? order.getCreatedAt().toString() : null);

        List<OrderItemDto> itemDtos = order.getItems().stream().map(item -> {
            OrderItemDto idto = new OrderItemDto();
            idto.setId(item.getId());
            if (item.getRetailProduct() != null) {
                idto.setProductId(item.getRetailProduct().getId());
            } else if (item.getWholesaleProduct() != null) {
                idto.setProductId(item.getWholesaleProduct().getId());
            }
            idto.setProductName(item.getProductName());
            idto.setUnitLabel(item.getUnitLabel());
            idto.setQuantity(item.getQuantity());
            idto.setUnitPrice(item.getUnitPrice());
            idto.setDiscountAmount(item.getDiscountAmount());
            idto.setLineTotal(item.getLineTotal());
            return idto;
        }).toList();
        dto.setItems(itemDtos);

        if (order.getPayment() != null) {
            Payment p = order.getPayment();
            PaymentDto pdto = new PaymentDto();
            pdto.setId(p.getId());
            pdto.setPaymentMethod(p.getPaymentMethod());
            pdto.setPaymentStatus(p.getPaymentStatus());
            pdto.setTransactionReference(p.getTransactionReference());
            pdto.setAmount(p.getAmount());
            pdto.setPaidAt(p.getPaidAt() != null ? p.getPaidAt().toString() : null);
            dto.setPayment(pdto);
        }
        return dto;
    }

    public static ContactInquiryDto toContactInquiryDto(ContactInquiry inquiry) {
        ContactInquiryDto dto = new ContactInquiryDto();
        dto.setId(inquiry.getId());
        dto.setName(inquiry.getName());
        dto.setEmail(inquiry.getEmail());
        dto.setPhone(inquiry.getPhone());
        dto.setInquiryType(inquiry.getInquiryType());
        dto.setSubject(inquiry.getSubject());
        dto.setMessage(inquiry.getMessage());
        dto.setStatus(inquiry.getStatus());
        dto.setCreatedAt(inquiry.getCreatedAt() != null ? inquiry.getCreatedAt().toString() : null);
        return dto;
    }
}

package com.shop.platform.service;

import com.shop.platform.entity.Order;

public interface InvoiceService {
    byte[] generateInvoicePdf(Order order);
}

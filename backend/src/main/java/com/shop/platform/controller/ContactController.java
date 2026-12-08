package com.shop.platform.controller;

import com.shop.platform.dto.AdminDtos.ContactInquiryDto;
import com.shop.platform.dto.AdminDtos.ContactInquiryRequest;
import com.shop.platform.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class ContactController {

    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping("/api/contact")
    public ResponseEntity<ContactInquiryDto> submitInquiry(@Valid @RequestBody ContactInquiryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contactService.submitInquiry(request));
    }

    @GetMapping("/api/public/store-info")
    public ResponseEntity<Map<String, Object>> getStoreInfo() {
        Map<String, Object> info = new java.util.LinkedHashMap<>();
        info.put("storeName", "GreenBasket Provisions & Wholesale Agency");
        info.put("tagline", "Fresh Everyday Groceries & Reliable Bulk Supply Since 1998");
        info.put("address", "42 Market Yard Main Road, Gandhi Nagar, Bengaluru 560009");
        info.put("retailHours", "Mon - Sun: 7:00 AM to 9:30 PM");
        info.put("wholesaleHours", "Mon - Sat: 6:00 AM to 7:00 PM (Dispatch Gate Opens 5:30 AM)");
        info.put("phone", "+91 98765 43210");
        info.put("wholesaleDeskPhone", "+91 98765 43211");
        info.put("email", "support@greenbasketprovisions.com");
        info.put("gstNumber", "29AABCG4521K1Z8");
        info.put("deliveryInfo", Map.of(
                "retail", "Same-day local delivery within 10 km for orders placed before 6:00 PM. Free delivery above INR 499.",
                "wholesale", "Next-morning tempo/mini-truck dispatch across city & district hubs. GST invoice provided with every bulk shipment."
        ));
        info.put("paymentMethods", new String[]{"Cash on Delivery (COD)", "UPI", "Debit / Credit Card", "Bank Transfer (NEFT/RTGS for Wholesale)", "Razorpay"});
        return ResponseEntity.ok(info);
    }
}

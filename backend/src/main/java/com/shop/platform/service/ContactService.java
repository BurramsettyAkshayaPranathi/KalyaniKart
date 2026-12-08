package com.shop.platform.service;

import com.shop.platform.dto.AdminDtos.ContactInquiryDto;
import com.shop.platform.dto.AdminDtos.ContactInquiryRequest;
import com.shop.platform.entity.InquiryStatus;

import java.util.List;

public interface ContactService {
    ContactInquiryDto submitInquiry(ContactInquiryRequest request);
    List<ContactInquiryDto> getAllInquiries();
    ContactInquiryDto updateInquiryStatus(Long id, InquiryStatus status);
}

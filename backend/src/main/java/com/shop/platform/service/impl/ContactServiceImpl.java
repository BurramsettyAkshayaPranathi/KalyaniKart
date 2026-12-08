package com.shop.platform.service.impl;

import com.shop.platform.dto.AdminDtos.ContactInquiryDto;
import com.shop.platform.dto.AdminDtos.ContactInquiryRequest;
import com.shop.platform.entity.ContactInquiry;
import com.shop.platform.entity.InquiryStatus;
import com.shop.platform.entity.InquiryType;
import com.shop.platform.exception.ApiException;
import com.shop.platform.repository.ContactInquiryRepository;
import com.shop.platform.service.ContactService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ContactServiceImpl implements ContactService {

    private final ContactInquiryRepository contactInquiryRepository;

    public ContactServiceImpl(ContactInquiryRepository contactInquiryRepository) {
        this.contactInquiryRepository = contactInquiryRepository;
    }

    @Override
    @Transactional
    public ContactInquiryDto submitInquiry(ContactInquiryRequest request) {
        ContactInquiry inquiry = new ContactInquiry();
        inquiry.setName(request.getName().trim());
        inquiry.setEmail(request.getEmail().trim());
        inquiry.setPhone(request.getPhone());
        inquiry.setInquiryType(request.getInquiryType() != null ? request.getInquiryType() : InquiryType.GENERAL);
        inquiry.setSubject(request.getSubject().trim());
        inquiry.setMessage(request.getMessage().trim());
        inquiry.setStatus(InquiryStatus.OPEN);
        return DtoMapper.toContactInquiryDto(contactInquiryRepository.save(inquiry));
    }

    @Override
    public List<ContactInquiryDto> getAllInquiries() {
        return contactInquiryRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(DtoMapper::toContactInquiryDto)
                .toList();
    }

    @Override
    @Transactional
    public ContactInquiryDto updateInquiryStatus(Long id, InquiryStatus status) {
        ContactInquiry inquiry = contactInquiryRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Inquiry not found"));
        inquiry.setStatus(status);
        return DtoMapper.toContactInquiryDto(contactInquiryRepository.save(inquiry));
    }
}

package com.shop.platform.repository;

import com.shop.platform.entity.Role;
import com.shop.platform.entity.User;
import com.shop.platform.entity.WholesaleApprovalStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByRole(Role role);
    List<User> findByRoleOrderByCreatedAtDesc(Role role);
    List<User> findByRoleAndWholesaleApprovalStatusOrderByCreatedAtDesc(Role role, WholesaleApprovalStatus status);
    long countByRole(Role role);
    long countByRoleAndWholesaleApprovalStatus(Role role, WholesaleApprovalStatus status);
}

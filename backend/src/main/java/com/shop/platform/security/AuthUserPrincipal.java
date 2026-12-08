package com.shop.platform.security;

import com.shop.platform.entity.Role;
import com.shop.platform.entity.User;
import com.shop.platform.entity.WholesaleApprovalStatus;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class AuthUserPrincipal implements UserDetails {

    private final Long id;
    private final String email;
    private final String passwordHash;
    private final Role role;
    private final WholesaleApprovalStatus wholesaleApprovalStatus;
    private final boolean active;

    public AuthUserPrincipal(User user) {
        this.id = user.getId();
        this.email = user.getEmail();
        this.passwordHash = user.getPasswordHash();
        this.role = user.getRole();
        this.wholesaleApprovalStatus = user.getWholesaleApprovalStatus();
        this.active = Boolean.TRUE.equals(user.getActive());
    }

    public Long getId() { return id; }
    public Role getRole() { return role; }
    public WholesaleApprovalStatus getWholesaleApprovalStatus() { return wholesaleApprovalStatus; }
    public boolean isApprovedWholesaleBuyer() {
        return role == Role.ADMIN || (role == Role.WHOLESALE_BUYER && wholesaleApprovalStatus == WholesaleApprovalStatus.APPROVED);
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getPassword() { return passwordHash; }

    @Override
    public String getUsername() { return email; }

    @Override
    public boolean isAccountNonExpired() { return true; }

    @Override
    public boolean isAccountNonLocked() { return active; }

    @Override
    public boolean isCredentialsNonExpired() { return true; }

    @Override
    public boolean isEnabled() { return active; }
}

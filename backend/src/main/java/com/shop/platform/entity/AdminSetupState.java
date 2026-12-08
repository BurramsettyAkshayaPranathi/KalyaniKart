package com.shop.platform.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "admin_setup_state")
public class AdminSetupState {

    @Id
    private Integer id;

    @Column(nullable = false)
    private boolean completed;

    protected AdminSetupState() {}

    public AdminSetupState(Integer id, boolean completed) {
        this.id = id;
        this.completed = completed;
    }

    public Integer getId() { return id; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
}

package com.shop.platform.repository;

import com.shop.platform.entity.AdminSetupState;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AdminSetupStateRepository extends JpaRepository<AdminSetupState, Integer> {

    @Modifying
    @Query(value = "insert into admin_setup_state (id, completed) values (1, false) on conflict (id) do nothing",
            nativeQuery = true)
    void ensureBootstrapRow();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select state from AdminSetupState state where state.id = :id")
    Optional<AdminSetupState> findByIdForUpdate(@Param("id") Integer id);
}

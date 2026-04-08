package com.example.auction_service.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import com.example.auction_service.entity.Auction;
import com.example.auction_service.enumtype.AuctionStatus;

import jakarta.persistence.LockModeType;

public interface AuctionRepository extends JpaRepository<Auction, Long> {
    boolean existsByItemIdAndStatusIn(Long itemId, java.util.Collection<AuctionStatus> statuses);

    java.util.List<Auction> findBySellerIdOrderByCreatedAtDesc(Long sellerId);

    /** Tìm tất cả phiên đang ACTIVE đã hết endedAt — dùng cho scheduler */
    java.util.List<Auction> findByStatusAndEndedAtBefore(AuctionStatus status, java.time.LocalDateTime now);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Auction a where a.id = :id")
    Optional<Auction> findByIdForUpdate(Long id);
}

package com.example.selection_service.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.selection_service.entity.Selection;

public interface SelectionRepository extends JpaRepository<Selection, Long> {

    /** Tìm selection (người thắng) theo phiên đấu giá */
    Optional<Selection> findByAuctionId(Long auctionId);

    /** Kiểm tra phiên đấu giá đã có người thắng chưa */
    boolean existsByAuctionId(Long auctionId);

    /** Lấy tất cả selections của seller (cross-auction) */
    List<Selection> findBySellerIdOrderByCreatedAtDesc(Long sellerId);
}

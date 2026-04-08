package com.example.bid_service.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.bid_service.entity.Bid;

public interface BidRepository extends JpaRepository<Bid, Long> {

    List<Bid> findByAuctionIdOrderByCreatedAtDesc(Long auctionId);

    List<Bid> findByAuctionIdOrderByAmountDescCreatedAtAsc(Long auctionId);

    List<Bid> findByBidderIdOrderByCreatedAtDesc(Long bidderId);

    @Query("select max(b.amount) from Bid b where b.auctionId = :auctionId")
    BigDecimal findMaxAmountByAuctionId(Long auctionId);
}

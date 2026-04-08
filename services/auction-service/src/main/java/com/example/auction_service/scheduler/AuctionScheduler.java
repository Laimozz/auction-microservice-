package com.example.auction_service.scheduler;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.auction_service.entity.Auction;
import com.example.auction_service.enumtype.AuctionStatus;
import com.example.auction_service.repository.AuctionRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Tự động đóng các phiên đấu giá đã hết thời gian.
 * Chạy định kỳ theo auction.scheduler-interval-ms (mặc định mỗi 60 giây).
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class AuctionScheduler {

    private final AuctionRepository auctionRepository;

    @Scheduled(fixedDelayString = "${auction.scheduler-interval-ms:60000}")
    @Transactional
    public void closeExpiredAuctions() {
        List<Auction> expired = auctionRepository
            .findByStatusAndEndedAtBefore(AuctionStatus.ACTIVE, LocalDateTime.now());

        if (expired.isEmpty()) return;

        log.info("Scheduler: đóng {} phiên đấu giá hết hạn", expired.size());
        for (Auction auction : expired) {
            auction.setStatus(AuctionStatus.ENDED);
            log.info("  → Auction #{} (itemId={}) → ENDED", auction.getId(), auction.getItemId());
        }
        auctionRepository.saveAll(expired);
    }
}

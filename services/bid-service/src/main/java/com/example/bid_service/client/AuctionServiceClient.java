package com.example.bid_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "auction-service")
public interface AuctionServiceClient {

    /** Lấy chi tiết phiên đấu giá */
    @GetMapping("/api/auctions/{auctionId}")
    AuctionSnapshot getAuctionById(@PathVariable("auctionId") Long auctionId);

    /**
     * Gia hạn thời gian kết thúc phiên (dùng cho anti-snipe).
     * Endpoint này được thêm vào auction-service.
     */
    @PutMapping("/api/auctions/{auctionId}/extend")
    void extendAuction(@PathVariable("auctionId") Long auctionId,
                       @RequestParam("minutes") int minutes);

    /**
     * Cập nhật currentPrice và highestBidderId sau khi bid thành công.
     */
    @PutMapping("/api/auctions/{auctionId}/bid-update")
    void updateCurrentPrice(@PathVariable("auctionId") Long auctionId,
                            @RequestParam("bidderId") Long bidderId,
                            @RequestParam("amount") java.math.BigDecimal amount);
}

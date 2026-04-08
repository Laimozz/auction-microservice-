package com.example.user_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * Ghi chú:
 * Feign client này dùng để đọc thông tin phiên đấu giá từ auction-service trước khi thêm vào watchlist.
 */
@FeignClient(name = "auction-service", url = "${auction-service.base-url}")
public interface AuctionServiceClient {

    @GetMapping("/api/auctions/{auctionId}")
    AuctionClientResponse getAuctionById(@PathVariable("auctionId") Long auctionId);
}

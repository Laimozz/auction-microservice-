package com.example.selection_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

import com.example.selection_service.dto.response.AuctionResponse;

@FeignClient(name = "auction-service")
public interface AuctionServiceClient {

    /** Lấy chi tiết phiên đấu giá */
    @GetMapping("/api/auctions/{auctionId}")
    AuctionResponse getAuctionById(@PathVariable("auctionId") Long auctionId);

    /** Chuyển trạng thái auction sang SELECTING */
    @PutMapping("/api/auctions/{auctionId}/selecting")
    AuctionResponse markSelecting(@PathVariable("auctionId") Long auctionId);
}

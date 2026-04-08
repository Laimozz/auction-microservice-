package com.example.selection_service.client;

import java.util.List;

import com.example.selection_service.dto.response.BidResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

/**
 * Feign client gọi bid-service.
 * Dùng để lấy danh sách bid ranking khi seller chọn người mua.
 */
@FeignClient(name = "bid-service")
public interface BidServiceClient {

    /** Xếp hạng bidder của một phiên đấu giá (giá cao → thấp) */
    @GetMapping("/api/bids/{auctionId}/ranking")
    List<BidResponse> getBidRanking(@PathVariable("auctionId") Long auctionId);

    /** Lịch sử bid của một phiên đấu giá */
    @GetMapping("/api/bids/{auctionId}/history")
    List<BidResponse> getBidHistory(@PathVariable("auctionId") Long auctionId);
}

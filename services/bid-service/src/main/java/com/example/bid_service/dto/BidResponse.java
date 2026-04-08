package com.example.bid_service.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class BidResponse {
    private Long id;
    private Long auctionId;
    private Long bidderId;
    private BigDecimal amount;
    private LocalDateTime createdAt;
    /** true nếu lần đặt giá này đã kích hoạt anti-snipe gia hạn thêm 5 phút */
    private boolean antiSnipeTriggered;
}

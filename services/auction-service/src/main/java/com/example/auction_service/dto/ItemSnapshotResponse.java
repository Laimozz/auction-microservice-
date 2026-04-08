package com.example.auction_service.dto;

import java.math.BigDecimal;

import lombok.Data;

@Data
public class ItemSnapshotResponse {
    private Long id;
    private Long sellerId;
    private BigDecimal startingPrice;
    private BigDecimal bidStep;
    private String status;
}

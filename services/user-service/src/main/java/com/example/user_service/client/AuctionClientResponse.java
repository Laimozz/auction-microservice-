package com.example.user_service.client;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import lombok.Getter;
import lombok.Setter;

/**
 * Ghi chú:
 * DTO này chỉ lấy các trường cần thiết từ auction-service để kiểm tra watchlist.
 */
@Getter
@Setter
@JsonIgnoreProperties(ignoreUnknown = true)
public class AuctionClientResponse {

    private Long id;

    private String status;
}

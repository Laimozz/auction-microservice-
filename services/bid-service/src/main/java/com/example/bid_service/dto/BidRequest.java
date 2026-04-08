package com.example.bid_service.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BidRequest {

    @NotNull(message = "amount không được để trống")
    @DecimalMin(value = "1000", message = "Giá đặt tối thiểu là 1000")
    private BigDecimal amount;
}

package com.example.selection_service.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * Request để xác nhận kết quả đấu giá.
 * Hệ thống sẽ tự động chọn người đấu giá cao nhất.
 */
@Data
public class SelectionRequest {

    @NotNull(message = "auctionId không được để trống")
    private Long auctionId;
}

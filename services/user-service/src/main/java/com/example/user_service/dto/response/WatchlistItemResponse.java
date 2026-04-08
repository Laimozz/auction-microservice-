package com.example.user_service.dto.response;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Ghi chú:
 * DTO này trả về một phần tử trong danh sách theo dõi của người dùng.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WatchlistItemResponse {

    private Long id;

    private Long auctionId;

    private LocalDateTime createdAt;
}

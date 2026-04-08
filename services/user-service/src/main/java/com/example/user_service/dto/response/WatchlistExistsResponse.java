package com.example.user_service.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Ghi chú:
 * DTO này cho biết một phiên đấu giá có nằm trong watchlist của người dùng hay không.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WatchlistExistsResponse {

    private Long auctionId;

    private boolean inWatchlist;
}

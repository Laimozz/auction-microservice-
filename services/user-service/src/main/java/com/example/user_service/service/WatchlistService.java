package com.example.user_service.service;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;
import static org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE;

import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.example.user_service.client.AuctionClientResponse;
import com.example.user_service.client.AuctionServiceClient;
import com.example.user_service.dto.response.WatchlistExistsResponse;
import com.example.user_service.dto.response.WatchlistItemResponse;
import com.example.user_service.entity.WatchlistItem;
import com.example.user_service.repository.WatchlistRepository;

import feign.FeignException;
import lombok.RequiredArgsConstructor;

/**
 * Ghi chú:
 * Service này xử lý nghiệp vụ theo dõi phiên đấu giá yêu thích của người dùng.
 */
@Service
@RequiredArgsConstructor
public class WatchlistService {

    private static final Set<String> ALLOWED_WATCHLIST_STATUSES = Set.of("PENDING", "ACTIVE");

    private final WatchlistRepository watchlistRepository;
    private final AuctionServiceClient auctionServiceClient;

    @Transactional(readOnly = true)
    public List<WatchlistItemResponse> getMyWatchlist(Long userId) {
        return watchlistRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public WatchlistItemResponse addToWatchlist(Long userId, Long auctionId) {
        validateAuctionId(auctionId);

        WatchlistItem watchlistItem = watchlistRepository.findByUserIdAndAuctionId(userId, auctionId)
            .orElseGet(() -> {
                validateAuctionCanBeWatched(auctionId);
                return watchlistRepository.save(
                    WatchlistItem.builder()
                        .userId(userId)
                        .auctionId(auctionId)
                        .build()
                );
            });

        return toResponse(watchlistItem);
    }

    @Transactional
    public void removeFromWatchlist(Long userId, Long auctionId) {
        validateAuctionId(auctionId);
        watchlistRepository.deleteByUserIdAndAuctionId(userId, auctionId);
    }

    @Transactional(readOnly = true)
    public WatchlistExistsResponse isInWatchlist(Long userId, Long auctionId) {
        validateAuctionId(auctionId);
        return WatchlistExistsResponse.builder()
            .auctionId(auctionId)
            .inWatchlist(watchlistRepository.existsByUserIdAndAuctionId(userId, auctionId))
            .build();
    }

    private void validateAuctionId(Long auctionId) {
        if (auctionId == null || auctionId <= 0) {
            throw new ResponseStatusException(BAD_REQUEST, "auctionId phải lớn hơn 0");
        }
    }

    private void validateAuctionCanBeWatched(Long auctionId) {
        try {
            AuctionClientResponse auction = auctionServiceClient.getAuctionById(auctionId);
            if (auction == null || auction.getId() == null) {
                throw new ResponseStatusException(NOT_FOUND, "Không tìm thấy phiên đấu giá: " + auctionId);
            }

            String status = auction.getStatus();
            if (status == null || !ALLOWED_WATCHLIST_STATUSES.contains(status)) {
                throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Chỉ được theo dõi phiên đấu giá có trạng thái PENDING hoặc ACTIVE"
                );
            }
        } catch (FeignException.NotFound exception) {
            throw new ResponseStatusException(NOT_FOUND, "Không tìm thấy phiên đấu giá: " + auctionId);
        } catch (FeignException exception) {
            throw new ResponseStatusException(
                SERVICE_UNAVAILABLE,
                "Không thể kiểm tra thông tin auction-service lúc này"
            );
        }
    }

    private WatchlistItemResponse toResponse(WatchlistItem watchlistItem) {
        return WatchlistItemResponse.builder()
            .id(watchlistItem.getId())
            .auctionId(watchlistItem.getAuctionId())
            .createdAt(watchlistItem.getCreatedAt())
            .build();
    }
}

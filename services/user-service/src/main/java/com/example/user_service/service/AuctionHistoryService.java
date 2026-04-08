package com.example.user_service.service;

import static org.springframework.http.HttpStatus.SERVICE_UNAVAILABLE;

import java.util.Collections;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.user_service.client.BidParticipationClientResponse;
import com.example.user_service.client.BidServiceClient;
import com.example.user_service.dto.response.AuctionHistoryItemResponse;

import feign.FeignException;
import lombok.RequiredArgsConstructor;

/**
 * Ghi chú:
 * Service này tổng hợp lịch sử các phiên đấu giá mà người dùng đã từng tham gia.
 */
@Service
@RequiredArgsConstructor
public class AuctionHistoryService {

    private final BidServiceClient bidServiceClient;

    public List<AuctionHistoryItemResponse> getMyAuctionHistory(Long userId) {
        try {
            List<BidParticipationClientResponse> participations = bidServiceClient.getParticipations(userId);
            if (participations == null) {
                return Collections.emptyList();
            }

            return participations.stream()
                .map(this::toResponse)
                .toList();
        } catch (FeignException exception) {
            throw new ResponseStatusException(
                SERVICE_UNAVAILABLE,
                "Không thể lấy lịch sử đấu giá từ bid-service lúc này"
            );
        }
    }

    private AuctionHistoryItemResponse toResponse(BidParticipationClientResponse participation) {
        return AuctionHistoryItemResponse.builder()
            .auctionId(participation.getAuctionId())
            .lastBidAmount(participation.getLastBidAmount())
            .lastBidAt(participation.getLastBidAt())
            .bidCount(participation.getBidCount())
            .build();
    }
}

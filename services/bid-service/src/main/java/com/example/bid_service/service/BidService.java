package com.example.bid_service.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import com.example.bid_service.client.AuctionServiceClient;
import com.example.bid_service.client.AuctionSnapshot;
import com.example.bid_service.client.UserServiceClient;
import com.example.bid_service.dto.AuctionParticipationResponse;
import com.example.bid_service.dto.BidRequest;
import com.example.bid_service.dto.BidResponse;
import com.example.bid_service.dto.UserProfileResponse;
import com.example.bid_service.entity.Bid;
import com.example.bid_service.repository.BidRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class BidService {

    private static final int ANTI_SNIPE_THRESHOLD_MINUTES = 5;
    private static final BigDecimal DEFAULT_BID_STEP = BigDecimal.valueOf(1000);

    private final BidRepository bidRepository;
    private final AuctionServiceClient auctionServiceClient;
    private final UserServiceClient userServiceClient;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional
    public BidResponse placeBid(Long auctionId, Long bidderId, BidRequest request) {
        AuctionSnapshot auction = auctionServiceClient.getAuctionById(auctionId);

        if (!"ACTIVE".equals(auction.getStatus())) {
            throw new IllegalStateException(
                "Phien dau gia khong o trang thai ACTIVE (hien tai: " + auction.getStatus() + ")"
            );
        }

        if (auction.getEndedAt() != null && !auction.getEndedAt().isAfter(LocalDateTime.now())) {
            throw new IllegalStateException("Phien dau gia da het thoi gian nhan bid");
        }

        if (auction.getSellerId().equals(bidderId)) {
            throw new IllegalArgumentException("Seller khong the dat gia cho phien cua chinh minh");
        }

        validateBidderContactInfo(bidderId);

        BigDecimal currentPrice = bidRepository.findMaxAmountByAuctionId(auctionId);
        if (currentPrice == null) {
            currentPrice = auction.getCurrentPrice() != null ? auction.getCurrentPrice() : auction.getStartingPrice();
        }

        BigDecimal bidStep = auction.getBidStep() != null ? auction.getBidStep() : DEFAULT_BID_STEP;
        BigDecimal minimum = currentPrice.add(bidStep);

        if (request.getAmount().compareTo(minimum) < 0) {
            throw new IllegalArgumentException("Gia dat toi thieu phai la: " + minimum);
        }

        Bid bid = bidRepository.save(Bid.builder()
            .auctionId(auctionId)
            .bidderId(bidderId)
            .amount(request.getAmount())
            .build());

        try {
            auctionServiceClient.updateCurrentPrice(auctionId, bidderId, request.getAmount());
        } catch (Exception e) {
            log.warn("Khong the cap nhat currentPrice ben auction-service: {}", e.getMessage());
        }

        boolean antiSnipeTriggered = false;
        if (auction.getEndedAt() != null) {
            long minutesLeft = ChronoUnit.MINUTES.between(LocalDateTime.now(), auction.getEndedAt());
            if (minutesLeft >= 0 && minutesLeft < ANTI_SNIPE_THRESHOLD_MINUTES) {
                try {
                    auctionServiceClient.extendAuction(auctionId, ANTI_SNIPE_THRESHOLD_MINUTES);
                    antiSnipeTriggered = true;
                    log.info(
                        "Anti-snipe kich hoat: auction {} duoc gia han them {} phut",
                        auctionId,
                        ANTI_SNIPE_THRESHOLD_MINUTES
                    );
                } catch (Exception e) {
                    log.warn("Khong the gia han auction {}: {}", auctionId, e.getMessage());
                }
            }
        }

        BidResponse response = toBidResponse(bid, antiSnipeTriggered);
        messagingTemplate.convertAndSend("/topic/auctions/" + auctionId, response);
        return response;
    }

    public List<BidResponse> getBidHistory(Long auctionId) {
        return bidRepository.findByAuctionIdOrderByCreatedAtDesc(auctionId)
            .stream()
            .map(bid -> toBidResponse(bid, false))
            .toList();
    }

    public List<BidResponse> getBidRanking(Long auctionId) {
        return bidRepository.findByAuctionIdOrderByAmountDescCreatedAtAsc(auctionId)
            .stream()
            .map(bid -> toBidResponse(bid, false))
            .toList();
    }

    public List<AuctionParticipationResponse> getParticipatedAuctions(Long bidderId) {
        List<Bid> bids = bidRepository.findByBidderIdOrderByCreatedAtDesc(bidderId);
        Map<Long, AuctionParticipationResponse> participations = new LinkedHashMap<>();

        for (Bid bid : bids) {
            AuctionParticipationResponse current = participations.get(bid.getAuctionId());

            if (current == null) {
                participations.put(
                    bid.getAuctionId(),
                    AuctionParticipationResponse.builder()
                        .auctionId(bid.getAuctionId())
                        .lastBidAmount(bid.getAmount())
                        .lastBidAt(bid.getCreatedAt())
                        .bidCount(1)
                        .build()
                );
                continue;
            }

            current.setBidCount(current.getBidCount() + 1);
        }

        return participations.values().stream().toList();
    }

    private void validateBidderContactInfo(Long bidderId) {
        UserProfileResponse profile;

        try {
            profile = userServiceClient.getUserProfile(bidderId);
        } catch (Exception ex) {
            throw new IllegalStateException("Khong the kiem tra thong tin lien he cua ban truoc khi dat gia");
        }

        if (!StringUtils.hasText(profile.getEmail()) || !StringUtils.hasText(profile.getPhone())) {
            throw new IllegalStateException("Vui long cap nhat email va so dien thoai trong ho so truoc khi dat gia");
        }
    }

    private BidResponse toBidResponse(Bid bid, boolean antiSnipeTriggered) {
        return BidResponse.builder()
            .id(bid.getId())
            .auctionId(bid.getAuctionId())
            .bidderId(bid.getBidderId())
            .amount(bid.getAmount())
            .createdAt(bid.getCreatedAt())
            .antiSnipeTriggered(antiSnipeTriggered)
            .build();
    }
}

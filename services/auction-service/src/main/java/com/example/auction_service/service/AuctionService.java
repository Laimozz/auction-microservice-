package com.example.auction_service.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.auction_service.client.ItemServiceClient;
import com.example.auction_service.dto.AuctionResponse;
import com.example.auction_service.dto.ItemSnapshotResponse;
import com.example.auction_service.entity.Auction;
import com.example.auction_service.enumtype.AuctionStatus;
import com.example.auction_service.repository.AuctionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuctionService {

    private static final BigDecimal DEFAULT_BID_STEP = BigDecimal.valueOf(1000);

    @Value("${auction.duration-seconds:3600}")
    private long auctionDurationSeconds;

    private final AuctionRepository auctionRepository;
    private final ItemServiceClient itemServiceClient;

    /**
     * Tạo phiên đấu giá từ item đã APPROVED.
     * endedAt = now + 24h (Quartz Scheduler sẽ tự đóng khi đến giờ).
     */
    @Transactional
    public AuctionResponse createFromApprovedItem(Long itemId, Long sellerId) {
        ItemSnapshotResponse item = itemServiceClient.getItemById(itemId);

        if (!"APPROVED".equals(item.getStatus())) {
            throw new IllegalArgumentException("Item phải ở trạng thái APPROVED để tạo phiên đấu giá");
        }
        if (!sellerId.equals(item.getSellerId())) {
            throw new IllegalArgumentException("Chỉ chủ sản phẩm mới được tạo phiên đấu giá");
        }
        if (auctionRepository.existsByItemIdAndStatusIn(itemId, List.of(AuctionStatus.PENDING, AuctionStatus.ACTIVE, AuctionStatus.SELECTING))) {
            throw new IllegalStateException("Item đã có phiên đấu giá đang hoạt động");
        }

        LocalDateTime now = LocalDateTime.now();
        Auction auction = auctionRepository.save(Auction.builder()
            .itemId(itemId)
            .sellerId(item.getSellerId())
            .startingPrice(item.getStartingPrice())
            .bidStep(item.getBidStep() != null ? item.getBidStep() : DEFAULT_BID_STEP)
            .currentPrice(item.getStartingPrice())
            .status(AuctionStatus.ACTIVE)
            .endedAt(now.plusSeconds(auctionDurationSeconds))
            .build());

        return toResponse(auction);
    }

    public List<AuctionResponse> getAllAuctions() {
        return auctionRepository.findAll().stream().map(this::toResponse).toList();
    }

    public List<AuctionResponse> getAuctionsBySeller(Long sellerId) {
        return auctionRepository.findBySellerIdOrderByCreatedAtDesc(sellerId)
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public AuctionResponse getAuctionById(Long auctionId) {
        return toResponse(findAuction(auctionId));
    }

    /**
     * Seller kết thúc phiên thủ công → ENDED.
     */
    @Transactional
    public AuctionResponse endAuction(Long auctionId, Long sellerId) {
        Auction auction = auctionRepository.findByIdForUpdate(auctionId)
            .orElseThrow(() -> new IllegalArgumentException("Auction không tồn tại: " + auctionId));

        if (!auction.getSellerId().equals(sellerId)) {
            throw new IllegalArgumentException("Chỉ seller mới có quyền kết thúc phiên");
        }
        if (auction.getStatus() != AuctionStatus.ACTIVE) {
            throw new IllegalStateException("Chỉ có thể kết thúc phiên đang ACTIVE");
        }
        auction.setStatus(AuctionStatus.ENDED);
        return toResponse(auctionRepository.save(auction));
    }

    /**
     * Chuyển trạng thái auction sang SELECTING.
     * Được gọi bởi selection-service khi seller chọn người mua lần đầu.
     */
    @Transactional
    public AuctionResponse markSelecting(Long auctionId) {
        Auction auction = auctionRepository.findByIdForUpdate(auctionId)
            .orElseThrow(() -> new IllegalArgumentException("Auction không tồn tại: " + auctionId));

        if (auction.getStatus() != AuctionStatus.ENDED && auction.getStatus() != AuctionStatus.SELECTING) {
            throw new IllegalStateException("Auction phải ở trạng thái ENDED để chuyển sang SELECTING");
        }
        auction.setStatus(AuctionStatus.SELECTING);
        return toResponse(auctionRepository.save(auction));
    }

    /**
     * Gia hạn endedAt thêm N phút (dùng cho anti-snipe từ bid-service).
     */
    @Transactional
    public AuctionResponse extendAuction(Long auctionId, int minutes) {
        Auction auction = auctionRepository.findByIdForUpdate(auctionId)
            .orElseThrow(() -> new IllegalArgumentException("Auction không tồn tại: " + auctionId));

        if (auction.getStatus() != AuctionStatus.ACTIVE) {
            throw new IllegalStateException("Chỉ có thể gia hạn phiên đang ACTIVE");
        }
        LocalDateTime newEndedAt = (auction.getEndedAt() != null ? auction.getEndedAt() : LocalDateTime.now())
            .plusMinutes(minutes);
        auction.setEndedAt(newEndedAt);
        return toResponse(auctionRepository.save(auction));
    }

    /**
     * Cập nhật currentPrice và highestBidderId sau khi bid-service xử lý bid thành công.
     */
    @Transactional
    public void updateCurrentBid(Long auctionId, Long bidderId, BigDecimal amount) {
        Auction auction = auctionRepository.findByIdForUpdate(auctionId)
            .orElseThrow(() -> new IllegalArgumentException("Auction không tồn tại: " + auctionId));

        auction.setCurrentPrice(amount);
        auction.setHighestBidderId(bidderId);
        auctionRepository.save(auction);
    }

    // ─── Helper ──────────────────────────────────────────────────────────

    private Auction findAuction(Long auctionId) {
        return auctionRepository.findById(auctionId)
            .orElseThrow(() -> new IllegalArgumentException("Auction không tồn tại: " + auctionId));
    }

    private AuctionResponse toResponse(Auction auction) {
        return AuctionResponse.builder()
            .id(auction.getId())
            .itemId(auction.getItemId())
            .sellerId(auction.getSellerId())
            .startingPrice(auction.getStartingPrice())
            .bidStep(auction.getBidStep())
            .currentPrice(auction.getCurrentPrice())
            .highestBidderId(auction.getHighestBidderId())
            .status(auction.getStatus())
            .endedAt(auction.getEndedAt())
            .createdAt(auction.getCreatedAt())
            .build();
    }
}

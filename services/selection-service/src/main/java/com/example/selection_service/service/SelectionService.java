package com.example.selection_service.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.selection_service.Enum.SelectionStatus;
import com.example.selection_service.client.AuctionServiceClient;
import com.example.selection_service.client.BidServiceClient;
import com.example.selection_service.client.UserServiceClient;
import com.example.selection_service.dto.response.AuctionResponse;
import com.example.selection_service.dto.response.BidResponse;
import com.example.selection_service.dto.response.BidderContactResponse;
import com.example.selection_service.dto.response.SelectionResponse;
import com.example.selection_service.dto.response.UserProfileResponse;
import com.example.selection_service.entity.Selection;
import com.example.selection_service.repository.SelectionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SelectionService {

    private final SelectionRepository selectionRepository;
    private final AuctionServiceClient auctionServiceClient;
    private final BidServiceClient bidServiceClient;
    private final UserServiceClient userServiceClient;

    /**
     * Xác nhận kết quả đấu giá — tự động chọn người đấu giá CAO NHẤT.
     *
     * Luồng:
     *  1. Kiểm tra auction phải ở trạng thái ENDED
     *  2. Kiểm tra seller sở hữu auction
     *  3. Kiểm tra auction chưa có selection
     *  4. Gọi bid-service lấy bid ranking → lấy bidder đầu tiên (giá cao nhất)
     *  5. Tạo bản ghi Selection với winner tự động
    *  6. Đồng bộ auction-service: chuyển trạng thái phiên sang SELECTING
     */
    @Transactional
    public SelectionResponse confirmAuctionResult(Long auctionId, Long sellerId) {
        // Gọi auction-service lấy thông tin phiên đấu giá
        AuctionResponse auction = auctionServiceClient.getAuctionById(auctionId);

        // Kiểm tra quyền sở hữu
        if (!auction.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Bạn không phải seller của phiên đấu giá này");
        }

        // Kiểm tra trạng thái phiên đấu giá phải là ENDED
        if (!"ENDED".equals(auction.getStatus())) {
            throw new RuntimeException("Phiên đấu giá phải ở trạng thái ENDED để xác nhận kết quả");
        }

        // Kiểm tra đã có kết quả chưa (mỗi auction chỉ có 1 winner)
        if (selectionRepository.existsByAuctionId(auctionId)) {
            throw new RuntimeException("Phiên đấu giá này đã được xác nhận kết quả rồi");
        }

        // Lấy bảng xếp hạng bid từ bid-service (giá cao → thấp)
        List<BidResponse> ranking = bidServiceClient.getBidRanking(auctionId);
        if (ranking.isEmpty()) {
            throw new RuntimeException("Phiên đấu giá chưa có ai tham gia đấu giá");
        }

        // Người đấu giá cao nhất = đầu tiên trong ranking
        BidResponse highestBid = ranking.get(0);

        Selection selection = Selection.builder()
            .auctionId(auctionId)
            .sellerId(sellerId)
            .winnerId(highestBid.getBidderId())
            .winningBid(highestBid.getAmount())
            .status(SelectionStatus.PENDING)
            .build();

        Selection savedSelection = selectionRepository.save(selection);

        // Đồng bộ trạng thái phiên đấu giá sang SELECTING sau khi xác nhận winner.
        auctionServiceClient.markSelecting(auctionId);

        return toResponse(savedSelection);
    }

    /**
     * Xem kết quả đấu giá (ai thắng) — ai cũng có thể xem.
     */
    public SelectionResponse getSelectionByAuction(Long auctionId) {
        Selection selection = selectionRepository.findByAuctionId(auctionId)
            .orElseThrow(() -> new RuntimeException("Phiên đấu giá chưa được xác nhận kết quả"));
        return toResponse(selection);
    }

    /**
     * Lấy thông tin liên hệ (SĐT, email) của người thắng.
     * Chỉ seller sở hữu selection mới được xem.
     */
    public BidderContactResponse getWinnerContact(Long selectionId, Long sellerId) {
        Selection selection = findSelection(selectionId);

        if (!selection.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Bạn không có quyền xem thông tin liên hệ của người thắng");
        }

        // Gọi user-service lấy profile người thắng
        UserProfileResponse profile = userServiceClient.getUserProfile(selection.getWinnerId());

        return BidderContactResponse.builder()
            .bidderId(selection.getWinnerId())
            .fullName(profile.getFullName())
            .phone(profile.getPhone())
            .email(profile.getEmail())
            .build();
    }

    /**
     * Lấy tất cả selections của seller (cross-auction).
     */
    public List<SelectionResponse> getMySelections(Long sellerId) {
        return selectionRepository.findBySellerIdOrderByCreatedAtDesc(sellerId)
            .stream().map(this::toResponse).toList();
    }

    /**
     * Cập nhật trạng thái selection (CONTACTED, COMPLETED, CANCELLED).
     * Chỉ seller sở hữu mới được cập nhật.
     */
    @Transactional
    public SelectionResponse updateStatus(Long selectionId, Long sellerId, SelectionStatus newStatus) {
        Selection selection = findSelection(selectionId);

        if (!selection.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Bạn không có quyền cập nhật selection này");
        }

        selection.setStatus(newStatus);
        return toResponse(selectionRepository.save(selection));
    }

    // ─── Helper ──────────────────────────────────────────────────────────

    private Selection findSelection(Long selectionId) {
        return selectionRepository.findById(selectionId)
            .orElseThrow(() -> new RuntimeException("Selection không tồn tại: " + selectionId));
    }

    private SelectionResponse toResponse(Selection selection) {
        return SelectionResponse.builder()
            .id(selection.getId())
            .auctionId(selection.getAuctionId())
            .sellerId(selection.getSellerId())
            .winnerId(selection.getWinnerId())
            .winningBid(selection.getWinningBid())
            .status(selection.getStatus())
            .createdAt(selection.getCreatedAt())
            .updatedAt(selection.getUpdatedAt())
            .build();
    }
}

package com.example.user_service.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.http.HttpStatus.BAD_REQUEST;

import java.time.LocalDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.web.server.ResponseStatusException;

import com.example.user_service.client.AuctionClientResponse;
import com.example.user_service.client.AuctionServiceClient;
import com.example.user_service.dto.response.WatchlistExistsResponse;
import com.example.user_service.dto.response.WatchlistItemResponse;
import com.example.user_service.entity.WatchlistItem;
import com.example.user_service.repository.WatchlistRepository;

import jakarta.annotation.Resource;

/**
 * Ghi chú:
 * Nhóm test này kiểm tra nghiệp vụ watchlist bằng repository thật trên H2
 * và mock lời gọi sang auction-service để không phụ thuộc service ngoài.
 */
@DataJpaTest
class WatchlistServiceTests {

    @Resource
    private WatchlistRepository watchlistRepository;

    private AuctionServiceClient auctionServiceClient;

    private WatchlistService watchlistService;

    @BeforeEach
    void khoi_tao_du_lieu_test() {
        watchlistRepository.deleteAll();
        auctionServiceClient = mock(AuctionServiceClient.class);
        watchlistService = new WatchlistService(watchlistRepository, auctionServiceClient);
    }

    @Test
    void getMyWatchlist_tra_danh_sach_theo_thu_tu_moi_nhat_truoc() {
        watchlistRepository.save(
            WatchlistItem.builder()
                .userId(15L)
                .auctionId(1001L)
                .createdAt(LocalDateTime.now().minusDays(1))
                .build()
        );
        watchlistRepository.save(
            WatchlistItem.builder()
                .userId(15L)
                .auctionId(1002L)
                .createdAt(LocalDateTime.now())
                .build()
        );

        List<WatchlistItemResponse> response = watchlistService.getMyWatchlist(15L);

        assertEquals(2, response.size());
        assertEquals(1002L, response.get(0).getAuctionId());
        assertEquals(1001L, response.get(1).getAuctionId());
    }

    @Test
    void addToWatchlist_khi_chua_co_ban_ghi_thi_tao_moi() {
        when(auctionServiceClient.getAuctionById(2001L)).thenReturn(taoAuction("ACTIVE", 2001L));

        WatchlistItemResponse response = watchlistService.addToWatchlist(15L, 2001L);

        assertNotNull(response.getId());
        assertEquals(2001L, response.getAuctionId());
        assertTrue(watchlistRepository.existsByUserIdAndAuctionId(15L, 2001L));
        verify(auctionServiceClient).getAuctionById(2001L);
    }

    @Test
    void addToWatchlist_khi_da_ton_tai_thi_khong_tao_trung() {
        watchlistRepository.save(
            WatchlistItem.builder()
                .userId(15L)
                .auctionId(2002L)
                .createdAt(LocalDateTime.now())
                .build()
        );

        WatchlistItemResponse response = watchlistService.addToWatchlist(15L, 2002L);

        assertEquals(2002L, response.getAuctionId());
        assertEquals(1, watchlistRepository.findByUserIdOrderByCreatedAtDesc(15L).size());
        verifyNoInteractions(auctionServiceClient);
    }

    @Test
    void addToWatchlist_khi_trang_thai_khong_hop_le_thi_tra_400() {
        when(auctionServiceClient.getAuctionById(2003L)).thenReturn(taoAuction("ENDED", 2003L));

        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> watchlistService.addToWatchlist(15L, 2003L)
        );

        assertEquals(BAD_REQUEST, exception.getStatusCode());
        assertFalse(watchlistRepository.existsByUserIdAndAuctionId(15L, 2003L));
    }

    @Test
    void addToWatchlist_khi_auction_id_khong_hop_le_thi_tra_400() {
        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> watchlistService.addToWatchlist(15L, 0L)
        );

        assertEquals(BAD_REQUEST, exception.getStatusCode());
        verifyNoInteractions(auctionServiceClient);
    }

    @Test
    void removeFromWatchlist_xoa_dung_ban_ghi() {
        watchlistRepository.save(
            WatchlistItem.builder()
                .userId(15L)
                .auctionId(2004L)
                .createdAt(LocalDateTime.now())
                .build()
        );

        watchlistService.removeFromWatchlist(15L, 2004L);

        assertFalse(watchlistRepository.existsByUserIdAndAuctionId(15L, 2004L));
    }

    @Test
    void isInWatchlist_tra_ve_dung_true_hoac_false() {
        watchlistRepository.save(
            WatchlistItem.builder()
                .userId(15L)
                .auctionId(2005L)
                .createdAt(LocalDateTime.now())
                .build()
        );

        WatchlistExistsResponse coTheoDoi = watchlistService.isInWatchlist(15L, 2005L);
        WatchlistExistsResponse khongTheoDoi = watchlistService.isInWatchlist(15L, 9999L);

        assertTrue(coTheoDoi.isInWatchlist());
        assertFalse(khongTheoDoi.isInWatchlist());
    }

    private AuctionClientResponse taoAuction(String status, Long auctionId) {
        AuctionClientResponse response = new AuctionClientResponse();
        response.setId(auctionId);
        response.setStatus(status);
        return response;
    }
}

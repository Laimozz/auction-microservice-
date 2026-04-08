package com.example.user_service.controller;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import com.example.user_service.dto.response.WatchlistExistsResponse;
import com.example.user_service.dto.response.WatchlistItemResponse;
import com.example.user_service.service.WatchlistService;

/**
 * Ghi chú:
 * Nhóm test này kiểm tra các endpoint watchlist ở mức HTTP mà không cần chạy toàn bộ server.
 */
@ExtendWith(MockitoExtension.class)
class WatchlistControllerTests {

    @Mock
    private WatchlistService watchlistService;

    private MockMvc mockMvc;

    @BeforeEach
    void khoi_tao_mockMvc() {
        WatchlistController controller = new WatchlistController(watchlistService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller).build();
    }

    @Test
    void get_watchlist_khong_co_auth_thi_ra_401() throws Exception {
        mockMvc.perform(get("/api/users/me/watchlist"))
            .andExpect(status().isUnauthorized());

        verifyNoInteractions(watchlistService);
    }

    @Test
    void get_watchlist_hop_le_thi_ra_200() throws Exception {
        when(watchlistService.getMyWatchlist(15L)).thenReturn(List.of(
            WatchlistItemResponse.builder()
                .id(1L)
                .auctionId(101L)
                .build()
        ));

        mockMvc.perform(
                get("/api/users/me/watchlist")
                    .principal(new UsernamePasswordAuthenticationToken("15", null))
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].auctionId").value(101));
    }

    @Test
    void post_add_watchlist_hop_le_thi_ra_200() throws Exception {
        when(watchlistService.addToWatchlist(eq(15L), eq(101L))).thenReturn(
            WatchlistItemResponse.builder()
                .id(1L)
                .auctionId(101L)
                .build()
        );

        mockMvc.perform(
                post("/api/users/me/watchlist/101")
                    .principal(new UsernamePasswordAuthenticationToken("15", null))
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.auctionId").value(101));
    }

    @Test
    void delete_watchlist_hop_le_thi_ra_204() throws Exception {
        mockMvc.perform(
                delete("/api/users/me/watchlist/101")
                    .principal(new UsernamePasswordAuthenticationToken("15", null))
            )
            .andExpect(status().isNoContent());

        verify(watchlistService).removeFromWatchlist(15L, 101L);
    }

    @Test
    void get_exists_hop_le_thi_ra_200() throws Exception {
        when(watchlistService.isInWatchlist(15L, 101L)).thenReturn(
            WatchlistExistsResponse.builder()
                .auctionId(101L)
                .inWatchlist(true)
                .build()
        );

        mockMvc.perform(
                get("/api/users/me/watchlist/101/exists")
                    .principal(new UsernamePasswordAuthenticationToken("15", null))
            )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.auctionId").value(101))
            .andExpect(jsonPath("$.inWatchlist").value(true));
    }
}

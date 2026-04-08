package com.example.selection_service.dto.response;

import lombok.Builder;
import lombok.Data;

/**
 * Response chứa thông tin liên hệ của bidder.
 * Chỉ trả về cho seller sở hữu auction, sau khi seller đã chọn bidder đó.
 */
@Data
@Builder
public class BidderContactResponse {
    private Long bidderId;
    private String fullName;
    private String phone;
    private String email;
}

package com.example.item_service.dto.response;

import com.example.item_service.Enum.ItemStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ItemResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal startingPrice;
    private BigDecimal bidStep;
    private String category;
    private List<String> imageUrls;
    private Long sellerId;
    private ItemStatus status;
    private String rejectionReason;
    private LocalDateTime createdAt;
}

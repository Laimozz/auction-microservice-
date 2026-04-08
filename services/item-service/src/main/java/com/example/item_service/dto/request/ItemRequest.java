package com.example.item_service.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ItemRequest {

    @NotBlank(message = "Tên món đồ không được để trống")
    private String name;

    @NotBlank(message = "Mô tả không được để trống")
    private String description;

    @NotNull(message = "Giá khởi điểm không được để trống")
    @DecimalMin(value = "1000", message = "Giá khởi điểm tối thiểu 1.000đ")
    private BigDecimal startingPrice;

    @NotNull(message = "Bước nhảy không được để trống")
    @DecimalMin(value = "1000", message = "Bước nhảy tối thiểu 1.000đ")
    private BigDecimal bidStep;

    @NotBlank(message = "Danh mục không được để trống")
    private String category;
}

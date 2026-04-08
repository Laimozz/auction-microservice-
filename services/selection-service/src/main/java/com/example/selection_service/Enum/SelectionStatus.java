package com.example.selection_service.Enum;

public enum SelectionStatus {
    PENDING,    // Seller đã chọn bidder, đang chờ xác nhận / liên hệ
    CONTACTED,  // Seller đã liên hệ người mua
    COMPLETED,  // Giao dịch hoàn tất
    CANCELLED   // Seller hủy lựa chọn
}

package com.example.selection_service.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.example.selection_service.Enum.SelectionStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "selections")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Selection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** ID phiên đấu giá — mỗi auction chỉ có 1 selection (người thắng cao nhất) */
    @Column(nullable = false, unique = true)
    private Long auctionId;

    /** ID người bán — chính là seller sở hữu auction */
    @Column(nullable = false)
    private Long sellerId;

    /** ID người thắng (bidder có giá cao nhất) — tự động xác định */
    @Column(nullable = false)
    private Long winnerId;

    /** Giá đấu thắng */
    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal winningBid;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private SelectionStatus status = SelectionStatus.PENDING;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}

package com.example.item_service.repository;

import com.example.item_service.entity.Item;
import com.example.item_service.Enum.ItemStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findBySellerIdOrderByCreatedAtDesc(Long sellerId);
    List<Item> findByStatusOrderByCreatedAtDesc(ItemStatus status);
    List<Item> findByCategoryAndStatus(String category, ItemStatus status);
    List<Item> findByStatusInOrderByCreatedAtDesc(List<ItemStatus> statuses);
}

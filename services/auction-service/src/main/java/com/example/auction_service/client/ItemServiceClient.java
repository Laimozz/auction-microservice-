package com.example.auction_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import com.example.auction_service.dto.ItemSnapshotResponse;

@FeignClient(name = "item-service")
public interface ItemServiceClient {
    @GetMapping("/api/items/{id}")
    ItemSnapshotResponse getItemById(@PathVariable("id") Long id);
}

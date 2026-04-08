package com.example.item_service.controller;

import com.example.item_service.dto.request.ItemRequest;
import com.example.item_service.dto.request.RejectRequest;
import com.example.item_service.dto.response.ItemResponse;
import com.example.item_service.service.ItemService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('ROLE_USER')")
    public ResponseEntity<ItemResponse> createItem(
        @Valid @RequestPart("data") ItemRequest request,
        @RequestPart(value = "images", required = false) List<MultipartFile> images,
        Authentication authentication
    ) throws IOException {
        Long sellerId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(itemService.createItem(request, images, sellerId));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('ROLE_USER')")
    public ResponseEntity<ItemResponse> updatePendingItem(
        @PathVariable Long id,
        @Valid @RequestPart("data") ItemRequest request,
        @RequestPart(value = "images", required = false) List<MultipartFile> images,
        Authentication authentication
    ) throws IOException {
        Long sellerId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(itemService.updatePendingItem(id, request, images, sellerId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ItemResponse> getItem(@PathVariable Long id) {
        return ResponseEntity.ok(itemService.getItemById(id));
    }

    @GetMapping("/my")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<ItemResponse>> getMyItems(Authentication authentication) {
        Long sellerId = Long.parseLong(authentication.getName());
        return ResponseEntity.ok(itemService.getMyItems(sellerId));
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<ItemResponse>> getByCategory(@PathVariable String category) {
        return ResponseEntity.ok(itemService.getItemsByCategory(category));
    }

    @GetMapping("/pending")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<ItemResponse>> getPending() {
        return ResponseEntity.ok(itemService.getPendingItems());
    }

    @GetMapping("/admin/history")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<ItemResponse>> getReviewedItems() {
        return ResponseEntity.ok(itemService.getReviewedItems());
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ItemResponse> approve(@PathVariable Long id) {
        return ResponseEntity.ok(itemService.approveItem(id));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ItemResponse> reject(
        @PathVariable Long id,
        @Valid @RequestBody RejectRequest request
    ) {
        return ResponseEntity.ok(itemService.rejectItem(id, request.getReason()));
    }
}

package com.example.item_service.service;

import com.example.item_service.Enum.ItemStatus;
import com.example.item_service.dto.request.ItemRequest;
import com.example.item_service.dto.response.ItemResponse;
import com.example.item_service.entity.Item;
import com.example.item_service.repository.ItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ItemService {

    private final ItemRepository itemRepository;
    private final ImageStorageService imageStorageService;

    public ItemResponse createItem(
        ItemRequest request,
        List<MultipartFile> images,
        Long sellerId
    ) throws IOException {
        List<String> imageUrls = imageStorageService.uploadImages(images);

        Item item = Item.builder()
            .name(request.getName())
            .description(request.getDescription())
            .startingPrice(request.getStartingPrice())
            .bidStep(request.getBidStep())
            .category(request.getCategory())
            .imageUrls(imageUrls)
            .sellerId(sellerId)
            .status(ItemStatus.PENDING_REVIEW)
            .build();

        return toResponse(itemRepository.save(item));
    }

    public ItemResponse updatePendingItem(
        Long id,
        ItemRequest request,
        List<MultipartFile> images,
        Long sellerId
    ) throws IOException {
        Item item = findById(id);
        validateOwner(item, sellerId);
        validateStatus(item, ItemStatus.PENDING_REVIEW);

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setStartingPrice(request.getStartingPrice());
        item.setBidStep(request.getBidStep());
        item.setCategory(request.getCategory());

        if (images != null && !images.isEmpty()) {
            item.setImageUrls(imageStorageService.uploadImages(images));
        }

        return toResponse(itemRepository.save(item));
    }

    public ItemResponse getItemById(Long id) {
        return toResponse(findById(id));
    }

    public List<ItemResponse> getMyItems(Long sellerId) {
        return itemRepository.findBySellerIdOrderByCreatedAtDesc(sellerId)
            .stream().map(this::toResponse)
            .collect(Collectors.toList());
    }

    public List<ItemResponse> getItemsByCategory(String category) {
        return itemRepository.findByCategoryAndStatus(category, ItemStatus.APPROVED)
            .stream().map(this::toResponse)
            .collect(Collectors.toList());
    }

    public List<ItemResponse> getPendingItems() {
        return itemRepository.findByStatusOrderByCreatedAtDesc(ItemStatus.PENDING_REVIEW)
            .stream().map(this::toResponse)
            .collect(Collectors.toList());
    }

    public List<ItemResponse> getReviewedItems() {
        return itemRepository.findByStatusInOrderByCreatedAtDesc(Arrays.asList(ItemStatus.APPROVED, ItemStatus.REJECTED))
            .stream().map(this::toResponse)
            .collect(Collectors.toList());
    }

    public ItemResponse approveItem(Long id) {
        Item item = findById(id);
        validateStatus(item, ItemStatus.PENDING_REVIEW);
        item.setStatus(ItemStatus.APPROVED);
        return toResponse(itemRepository.save(item));
    }

    public ItemResponse rejectItem(Long id, String reason) {
        Item item = findById(id);
        validateStatus(item, ItemStatus.PENDING_REVIEW);
        item.setStatus(ItemStatus.REJECTED);
        item.setRejectionReason(reason);
        return toResponse(itemRepository.save(item));
    }

    private Item findById(Long id) {
        return itemRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Item không tồn tại: " + id));
    }

    private void validateStatus(Item item, ItemStatus expected) {
        if (item.getStatus() != expected) {
            throw new RuntimeException(
                "Item không ở trạng thái " + expected + ", hiện tại: " + item.getStatus()
            );
        }
    }

    private void validateOwner(Item item, Long sellerId) {
        if (!item.getSellerId().equals(sellerId)) {
            throw new RuntimeException("Chỉ chủ sản phẩm mới được sửa item này");
        }
    }

    private ItemResponse toResponse(Item item) {
        return ItemResponse.builder()
            .id(item.getId())
            .name(item.getName())
            .description(item.getDescription())
            .startingPrice(item.getStartingPrice())
            .bidStep(item.getBidStep())
            .category(item.getCategory())
            .imageUrls(item.getImageUrls())
            .sellerId(item.getSellerId())
            .status(item.getStatus())
            .rejectionReason(item.getRejectionReason())
            .createdAt(item.getCreatedAt())
            .build();
    }
}

package com.example.selection_service.dto.request;

import com.example.selection_service.Enum.SelectionStatus;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateSelectionStatusRequest {

    @NotNull(message = "status không được để trống")
    private SelectionStatus status;
}

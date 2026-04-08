package com.example.auth_service.dto;

import com.example.auth_service.Enum.Role;
import lombok.Data;

@Data
public class RegisterRequest {
    private String username;
    private String password;
    private Role role = Role.USER;
}

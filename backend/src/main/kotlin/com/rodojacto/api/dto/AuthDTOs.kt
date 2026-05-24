package com.rodojacto.api.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank

class LoginRequest(
    @field:NotBlank(message = "O e-mail é obrigatório.")
    @field:Email(message = "O e-mail deve ser válido.")
    val email: String? = null,

    @field:NotBlank(message = "A senha é obrigatória.")
    val password: String? = null
)

class LoginResponse(
    val token: String,
    val id: Long,
    val fullName: String,
    val email: String,
    val accessLevel: String,
    val organizationId: Long?
)

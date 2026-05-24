package com.rodojacto.api.dto

import java.time.LocalDateTime

class OrganizationRequest(
    val corporateName: String? = null,
    val registrationCode: String? = null
)

class OrganizationResponse(
    val id: Long,
    val corporateName: String,
    val registrationCode: String,
    val createdAt: LocalDateTime
)

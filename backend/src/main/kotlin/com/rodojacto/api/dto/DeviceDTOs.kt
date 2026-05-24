package com.rodojacto.api.dto

import java.time.LocalDateTime

class DeviceRequest(
    val model: String? = null,
    val assetTag: String? = null,
    val organizationId: Long? = null
)

class DeviceResponse(
    val id: Long,
    val model: String,
    val assetTag: String,
    val organizationId: Long?,
    val corporateName: String?,
    val createdAt: LocalDateTime
)

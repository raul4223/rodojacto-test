package com.rodojacto.api.dto

import java.time.LocalDateTime

class CollaboratorRequest(
    val fullName: String? = null,
    val email: String? = null,
    val password: String? = null,
    val accessLevel: String? = null,
    val organizationId: Long? = null
)

class CollaboratorResponse(
    val id: Long,
    val fullName: String,
    val email: String,
    val accessLevel: String,
    val organizationId: Long?,
    val corporateName: String?,
    val createdAt: LocalDateTime
)

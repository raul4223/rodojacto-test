package com.rodojacto.api.repository

import com.rodojacto.api.entity.Collaborator
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface CollaboratorRepository : JpaRepository<Collaborator, Long> {
    fun findByEmail(email: String): Collaborator?
    fun existsByEmail(email: String): Boolean
    fun findByOrganizationId(organizationId: Long): List<Collaborator>
}

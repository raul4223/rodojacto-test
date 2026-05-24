package com.rodojacto.api.repository

import com.rodojacto.api.entity.Organization
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface OrganizationRepository : JpaRepository<Organization, Long> {
    fun existsByRegistrationCode(registrationCode: String): Boolean
    fun existsByCorporateName(corporateName: String): Boolean
}

package com.rodojacto.api.service

import com.rodojacto.api.dto.OrganizationRequest
import com.rodojacto.api.dto.OrganizationResponse
import com.rodojacto.api.entity.Organization
import com.rodojacto.api.exception.ConflictException
import com.rodojacto.api.exception.ResourceNotFoundException
import com.rodojacto.api.repository.OrganizationRepository
import com.rodojacto.api.security.SecurityUtils
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
class OrganizationService(
    private val organizationRepository: OrganizationRepository,
    private val securityUtils: SecurityUtils
) {

    @Transactional(readOnly = true)
    fun listAll(): List<OrganizationResponse> {
        val currentCollaborator = securityUtils.getCurrentCollaborator()
        
        return if (securityUtils.isManager()) {
            organizationRepository.findAll().map { it.toResponse() }
        } else {
            val org = currentCollaborator.organization
                ?: throw ResourceNotFoundException("Colaborador não está vinculado a nenhuma organização.")
            listOf(org.toResponse())
        }
    }

    @Transactional(readOnly = true)
    fun findById(id: Long): OrganizationResponse {
        securityUtils.validateOperatorAccess(id)
        
        val organization = organizationRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Organização com ID $id não encontrada.") }
        
        return organization.toResponse()
    }

    @Transactional
    fun create(request: OrganizationRequest): OrganizationResponse {
        securityUtils.checkManagerAccess()

        val corporateName = request.corporateName?.trim()
            ?: throw IllegalArgumentException("O nome corporativo (corporateName) é obrigatório.")
        val registrationCode = request.registrationCode?.trim()
            ?: throw IllegalArgumentException("O código de registro (registrationCode) é obrigatório.")

        if (corporateName.isEmpty()) {
            throw IllegalArgumentException("O nome corporativo não pode ser vazio.")
        }
        if (registrationCode.isEmpty()) {
            throw IllegalArgumentException("O código de registro não pode ser vazio.")
        }

        if (organizationRepository.existsByCorporateName(corporateName)) {
            throw ConflictException("Já existe uma organização cadastrada com este nome corporativo.")
        }
        if (organizationRepository.existsByRegistrationCode(registrationCode)) {
            throw ConflictException("Já existe uma organização cadastrada com este código de registro (registrationCode).")
        }

        val organization = Organization(
            corporateName = corporateName,
            registrationCode = registrationCode,
            createdAt = LocalDateTime.now()
        )

        return organizationRepository.save(organization).toResponse()
    }

    @Transactional
    fun update(id: Long, request: OrganizationRequest): OrganizationResponse {
        securityUtils.checkManagerAccess()

        val organization = organizationRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Organização com ID $id no encontrada.") }

        request.corporateName?.trim()?.let { corporateName ->
            if (corporateName.isEmpty()) {
                throw IllegalArgumentException("O nome corporativo não pode ser vazio.")
            }
            if (corporateName != organization.corporateName && organizationRepository.existsByCorporateName(corporateName)) {
                throw ConflictException("Já existe uma organização cadastrada com este nome corporativo.")
            }
            organization.corporateName = corporateName
        }

        request.registrationCode?.trim()?.let { registrationCode ->
            if (registrationCode.isEmpty()) {
                throw IllegalArgumentException("O código de registro não pode ser vazio.")
            }
            if (registrationCode != organization.registrationCode && organizationRepository.existsByRegistrationCode(registrationCode)) {
                throw ConflictException("Já existe uma organização cadastrada com este código de registro.")
            }
            organization.registrationCode = registrationCode
        }

        return organizationRepository.save(organization).toResponse()
    }

    @Transactional
    fun delete(id: Long) {
        securityUtils.checkManagerAccess()

        val organization = organizationRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Organização com ID $id não encontrada.") }

        organizationRepository.delete(organization)
    }

    fun Organization.toResponse() = OrganizationResponse(
        id = this.id!!,
        corporateName = this.corporateName,
        registrationCode = this.registrationCode,
        createdAt = this.createdAt
    )
}

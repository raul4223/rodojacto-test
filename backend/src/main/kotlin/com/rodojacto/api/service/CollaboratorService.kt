package com.rodojacto.api.service

import com.rodojacto.api.dto.CollaboratorRequest
import com.rodojacto.api.dto.CollaboratorResponse
import com.rodojacto.api.entity.Collaborator
import com.rodojacto.api.enums.AccessLevel
import com.rodojacto.api.exception.ConflictException
import com.rodojacto.api.exception.ResourceNotFoundException
import com.rodojacto.api.repository.CollaboratorRepository
import com.rodojacto.api.repository.OrganizationRepository
import com.rodojacto.api.security.SecurityUtils
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
class CollaboratorService(
    private val collaboratorRepository: CollaboratorRepository,
    private val organizationRepository: OrganizationRepository,
    private val passwordEncoder: PasswordEncoder,
    private val securityUtils: SecurityUtils
) {

    @Transactional(readOnly = true)
    fun listAll(): List<CollaboratorResponse> {
        val current = securityUtils.getCurrentCollaborator()
        
        return if (securityUtils.isManager()) {
            collaboratorRepository.findAll().map { it.toResponse() }
        } else {
            val orgId = current.organization?.id
                ?: throw ResourceNotFoundException("Colaborador logado não está vinculado a nenhuma organização.")
            collaboratorRepository.findByOrganizationId(orgId).map { it.toResponse() }
        }
    }

    @Transactional(readOnly = true)
    fun findById(id: Long): CollaboratorResponse {
        val collaborator = collaboratorRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Colaborador com ID $id não encontrado.") }

        securityUtils.validateOperatorAccess(collaborator.organization?.id)

        return collaborator.toResponse()
    }

    @Transactional
    fun create(request: CollaboratorRequest): CollaboratorResponse {
        securityUtils.checkManagerAccess()

        val fullName = request.fullName?.trim()
            ?: throw IllegalArgumentException("O nome completo (fullName) é obrigatório.")
        val email = request.email?.trim()?.lowercase()
            ?: throw IllegalArgumentException("O e-mail (email) é obrigatório.")
        val rawPassword = request.password
            ?: throw IllegalArgumentException("A senha (password) é obrigatória ao criar um colaborador.")
        val accessLevelStr = request.accessLevel
            ?: throw IllegalArgumentException("O nível de acesso (accessLevel) é obrigatório.")
        val organizationId = request.organizationId
            ?: throw IllegalArgumentException("O ID da organização (organizationId) é obrigatório.")

        if (fullName.isEmpty()) {
            throw IllegalArgumentException("O nome completo não pode ser vazio.")
        }
        if (email.isEmpty()) {
            throw IllegalArgumentException("O e-mail não pode ser vazio.")
        }
        if (rawPassword.isEmpty()) {
            throw IllegalArgumentException("A senha não pode ser vazia.")
        }

        // Validar formato de e-mail básico
        if (!email.contains("@") || !email.contains(".")) {
            throw IllegalArgumentException("O e-mail fornecido é inválido.")
        }

        val accessLevel = try {
            AccessLevel.valueOf(accessLevelStr.uppercase())
        } catch (e: Exception) {
            throw IllegalArgumentException("Nível de acesso inválido. Use MANAGER ou OPERATOR.")
        }

        if (collaboratorRepository.existsByEmail(email)) {
            throw ConflictException("Este e-mail já está cadastrado no sistema.")
        }

        val organization = organizationRepository.findById(organizationId)
            .orElseThrow { ResourceNotFoundException("Organização com ID $organizationId não existe.") }

        val collaborator = Collaborator(
            fullName = fullName,
            email = email,
            password = passwordEncoder.encode(rawPassword)!!,
            accessLevel = accessLevel,
            organization = organization,
            createdAt = LocalDateTime.now()
        )

        return collaboratorRepository.save(collaborator).toResponse()
    }

    @Transactional
    fun update(id: Long, request: CollaboratorRequest): CollaboratorResponse {
        securityUtils.checkManagerAccess()

        val collaborator = collaboratorRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Colaborador com ID $id não encontrado.") }

        request.fullName?.trim()?.let { fullName ->
            if (fullName.isEmpty()) {
                throw IllegalArgumentException("O nome completo não pode ser vazio.")
            }
            collaborator.fullName = fullName
        }

        request.email?.trim()?.lowercase()?.let { email ->
            if (email.isEmpty()) {
                throw IllegalArgumentException("O e-mail não pode ser vazio.")
            }
            if (!email.contains("@") || !email.contains(".")) {
                throw IllegalArgumentException("O e-mail fornecido é inválido.")
            }
            if (email != collaborator.email && collaboratorRepository.existsByEmail(email)) {
                throw ConflictException("Este e-mail já está cadastrado no sistema.")
            }
            collaborator.email = email
        }

        request.password?.let { rawPassword ->
            if (rawPassword.isEmpty()) {
                throw IllegalArgumentException("A senha não pode ser vazia.")
            }
            collaborator.password = passwordEncoder.encode(rawPassword)!!
        }

        request.accessLevel?.let { accessLevelStr ->
            val accessLevel = try {
                AccessLevel.valueOf(accessLevelStr.uppercase())
            } catch (e: Exception) {
                throw IllegalArgumentException("Nível de acesso inválido. Use MANAGER ou OPERATOR.")
            }
            collaborator.accessLevel = accessLevel
        }

        request.organizationId?.let { organizationId ->
            val organization = organizationRepository.findById(organizationId)
                .orElseThrow { ResourceNotFoundException("Organização com ID $organizationId não existe.") }
            collaborator.organization = organization
        }

        return collaboratorRepository.save(collaborator).toResponse()
    }

    @Transactional
    fun delete(id: Long) {
        securityUtils.checkManagerAccess()

        val collaborator = collaboratorRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Colaborador com ID $id não encontrado.") }

        collaboratorRepository.delete(collaborator)
    }

    fun Collaborator.toResponse() = CollaboratorResponse(
        id = this.id!!,
        fullName = this.fullName,
        email = this.email,
        accessLevel = this.accessLevel.name,
        organizationId = this.organization?.id,
        corporateName = this.organization?.corporateName,
        createdAt = this.createdAt
    )
}

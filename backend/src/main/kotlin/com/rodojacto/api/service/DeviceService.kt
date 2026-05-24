package com.rodojacto.api.service

import com.rodojacto.api.dto.DeviceRequest
import com.rodojacto.api.dto.DeviceResponse
import com.rodojacto.api.entity.Device
import com.rodojacto.api.exception.ConflictException
import com.rodojacto.api.exception.ResourceNotFoundException
import com.rodojacto.api.repository.DeviceRepository
import com.rodojacto.api.repository.OrganizationRepository
import com.rodojacto.api.security.SecurityUtils
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Service
class DeviceService(
    private val deviceRepository: DeviceRepository,
    private val organizationRepository: OrganizationRepository,
    private val securityUtils: SecurityUtils
) {

    @Transactional(readOnly = true)
    fun listAll(): List<DeviceResponse> {
        val current = securityUtils.getCurrentCollaborator()

        return if (securityUtils.isManager()) {
            deviceRepository.findAll().map { it.toResponse() }
        } else {
            val orgId = current.organization?.id
                ?: throw ResourceNotFoundException("Colaborador logado não está vinculado a nenhuma organização.")
            deviceRepository.findByOrganizationId(orgId).map { it.toResponse() }
        }
    }

    @Transactional(readOnly = true)
    fun findById(id: Long): DeviceResponse {
        val device = deviceRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Dispositivo com ID $id não encontrado.") }

        securityUtils.validateOperatorAccess(device.organization?.id)

        return device.toResponse()
    }

    @Transactional
    fun create(request: DeviceRequest): DeviceResponse {
        securityUtils.checkManagerAccess()

        val model = request.model?.trim()
            ?: throw IllegalArgumentException("O modelo (model) do dispositivo é obrigatório.")
        val assetTag = request.assetTag?.trim()
            ?: throw IllegalArgumentException("A etiqueta patrimonial (assetTag) é obrigatória.")
        val organizationId = request.organizationId
            ?: throw IllegalArgumentException("O ID da organização (organizationId) é obrigatório.")

        if (model.isEmpty()) {
            throw IllegalArgumentException("O modelo não pode ser vazio.")
        }
        if (assetTag.isEmpty()) {
            throw IllegalArgumentException("A etiqueta patrimonial não pode ser vazia.")
        }

        if (deviceRepository.existsByAssetTag(assetTag)) {
            throw ConflictException("Esta etiqueta patrimonial (assetTag) já está cadastrada no sistema.")
        }

        val organization = organizationRepository.findById(organizationId)
            .orElseThrow { ResourceNotFoundException("Organização com ID $organizationId não existe.") }

        val device = Device(
            model = model,
            assetTag = assetTag,
            organization = organization,
            createdAt = LocalDateTime.now()
        )

        return deviceRepository.save(device).toResponse()
    }

    @Transactional
    fun update(id: Long, request: DeviceRequest): DeviceResponse {
        securityUtils.checkManagerAccess()

        val device = deviceRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Dispositivo com ID $id não encontrado.") }

        request.model?.trim()?.let { model ->
            if (model.isEmpty()) {
                throw IllegalArgumentException("O modelo não pode ser vazio.")
            }
            device.model = model
        }

        request.assetTag?.trim()?.let { assetTag ->
            if (assetTag.isEmpty()) {
                throw IllegalArgumentException("A etiqueta patrimonial não pode ser vazia.")
            }
            if (assetTag != device.assetTag && deviceRepository.existsByAssetTag(assetTag)) {
                throw ConflictException("Esta etiqueta patrimonial (assetTag) já está cadastrada no sistema.")
            }
            device.assetTag = assetTag
        }

        request.organizationId?.let { organizationId ->
            val organization = organizationRepository.findById(organizationId)
                .orElseThrow { ResourceNotFoundException("Organização com ID $organizationId não existe.") }
            device.organization = organization
        }

        return deviceRepository.save(device).toResponse()
    }

    @Transactional
    fun delete(id: Long) {
        securityUtils.checkManagerAccess()

        val device = deviceRepository.findById(id)
            .orElseThrow { ResourceNotFoundException("Dispositivo com ID $id não encontrado.") }

        deviceRepository.delete(device)
    }

    fun Device.toResponse() = DeviceResponse(
        id = this.id!!,
        model = this.model,
        assetTag = this.assetTag,
        organizationId = this.organization?.id,
        corporateName = this.organization?.corporateName,
        createdAt = this.createdAt
    )
}

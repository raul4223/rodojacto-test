package com.rodojacto.api.repository

import com.rodojacto.api.entity.Device
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface DeviceRepository : JpaRepository<Device, Long> {
    fun existsByAssetTag(assetTag: String): Boolean
    fun findByOrganizationId(organizationId: Long): List<Device>
}

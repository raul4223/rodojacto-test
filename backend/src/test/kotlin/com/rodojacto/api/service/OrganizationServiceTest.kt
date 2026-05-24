package com.rodojacto.api.service

import com.rodojacto.api.dto.OrganizationRequest
import com.rodojacto.api.entity.Collaborator
import com.rodojacto.api.entity.Organization
import com.rodojacto.api.enums.AccessLevel
import com.rodojacto.api.exception.ForbiddenException
import com.rodojacto.api.repository.OrganizationRepository
import com.rodojacto.api.security.SecurityUtils
import org.junit.jupiter.api.Assertions.*
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertThrows
import org.junit.jupiter.api.extension.ExtendWith
import org.mockito.InjectMocks
import org.mockito.Mock
import org.mockito.Mockito.`when`
import org.mockito.Mockito.verify
import org.mockito.junit.jupiter.MockitoExtension
import java.time.LocalDateTime
import java.util.*

@ExtendWith(MockitoExtension::class)
class OrganizationServiceTest {

    @Mock
    lateinit var organizationRepository: OrganizationRepository

    @Mock
    lateinit var securityUtils: SecurityUtils

    @InjectMocks
    lateinit var organizationService: OrganizationService

    @Test
    fun `should list all organizations when user is MANAGER`() {
        // Arrange
        val org1 = Organization(id = 1L, corporateName = "Org 1", registrationCode = "111")
        val org2 = Organization(id = 2L, corporateName = "Org 2", registrationCode = "222")
        val manager = Collaborator(id = 10L, fullName = "Manager", accessLevel = AccessLevel.MANAGER)

        `when`(securityUtils.getCurrentCollaborator()).thenReturn(manager)
        `when`(securityUtils.isManager()).thenReturn(true)
        `when`(organizationRepository.findAll()).thenReturn(listOf(org1, org2))

        // Act
        val result = organizationService.listAll()

        // Assert
        assertEquals(2, result.size)
        assertEquals("Org 1", result[0].corporateName)
        assertEquals("Org 2", result[1].corporateName)
        verify(organizationRepository).findAll()
    }

    @Test
    fun `should list only own organization when user is OPERATOR`() {
        // Arrange
        val org = Organization(id = 1L, corporateName = "My Org", registrationCode = "111")
        val operator = Collaborator(id = 11L, fullName = "Operator", accessLevel = AccessLevel.OPERATOR, organization = org)

        `when`(securityUtils.getCurrentCollaborator()).thenReturn(operator)
        `when`(securityUtils.isManager()).thenReturn(false)

        // Act
        val result = organizationService.listAll()

        // Assert
        assertEquals(1, result.size)
        assertEquals("My Org", result[0].corporateName)
        assertEquals(1L, result[0].id)
    }

    @Test
    fun `should throw ForbiddenException when OPERATOR tries to create organization`() {
        // Arrange
        val request = OrganizationRequest(corporateName = "New Org", registrationCode = "999")
        `when`(securityUtils.checkManagerAccess()).thenThrow(ForbiddenException("Apenas administradores têm permissão."))

        // Act & Assert
        assertThrows<ForbiddenException> {
            organizationService.create(request)
        }
    }
}

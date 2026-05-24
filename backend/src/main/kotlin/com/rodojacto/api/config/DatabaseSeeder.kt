package com.rodojacto.api.config

import com.rodojacto.api.entity.Collaborator
import com.rodojacto.api.entity.Device
import com.rodojacto.api.entity.Organization
import com.rodojacto.api.enums.AccessLevel
import com.rodojacto.api.repository.CollaboratorRepository
import com.rodojacto.api.repository.DeviceRepository
import com.rodojacto.api.repository.OrganizationRepository
import org.springframework.boot.CommandLineRunner
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

@Component
class DatabaseSeeder(
    private val organizationRepository: OrganizationRepository,
    private val collaboratorRepository: CollaboratorRepository,
    private val deviceRepository: DeviceRepository,
    private val passwordEncoder: PasswordEncoder
) : CommandLineRunner {

    @Transactional
    override fun run(vararg args: String) {
        if (organizationRepository.count() == 0L) {
            println("=== Inicializando Banco de Dados com Dados de Semente (Seed) ===")

            // 1. Criar Organizações
            val rodojacto = Organization(
                corporateName = "Rodojacto Tecnologia",
                registrationCode = "RODO123",
                createdAt = LocalDateTime.now()
            )
            val exemplo = Organization(
                corporateName = "Empresa Exemplo",
                registrationCode = "EXMP456",
                createdAt = LocalDateTime.now()
            )

            organizationRepository.saveAll(listOf(rodojacto, exemplo))

            // 2. Criar Colaboradores
            val manager = Collaborator(
                fullName = "Admin Manager",
                email = "manager@email.com",
                password = passwordEncoder.encode("123456")!!,
                accessLevel = AccessLevel.MANAGER,
                organization = rodojacto,
                createdAt = LocalDateTime.now()
            )

            val operator = Collaborator(
                fullName = "Operador Teste",
                email = "operator@email.com",
                password = passwordEncoder.encode("123456")!!,
                accessLevel = AccessLevel.OPERATOR,
                organization = rodojacto,
                createdAt = LocalDateTime.now()
            )

            val operatorExemplo = Collaborator(
                fullName = "Operador Exemplo",
                email = "operatorexemplo@email.com",
                password = passwordEncoder.encode("123456")!!,
                accessLevel = AccessLevel.OPERATOR,
                organization = exemplo,
                createdAt = LocalDateTime.now()
            )

            collaboratorRepository.saveAll(listOf(manager, operator, operatorExemplo))

            // 3. Criar Dispositivos
            val device1 = Device(
                model = "Laptop Dell XPS",
                assetTag = "DELL-001",
                organization = rodojacto,
                createdAt = LocalDateTime.now()
            )

            val device2 = Device(
                model = "MacBook Pro M3",
                assetTag = "MAC-002",
                organization = rodojacto,
                createdAt = LocalDateTime.now()
            )

            val device3 = Device(
                model = "ThinkPad T14",
                assetTag = "THINK-003",
                organization = exemplo,
                createdAt = LocalDateTime.now()
            )

            deviceRepository.saveAll(listOf(device1, device2, device3))

            println("=== Banco de Dados Inicializado com Sucesso! ===")
        } else {
            println("=== Banco de Dados já contém registros. Seed ignorado. ===")
        }
    }
}

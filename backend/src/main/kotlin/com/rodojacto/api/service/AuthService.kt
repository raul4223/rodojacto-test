package com.rodojacto.api.service

import com.rodojacto.api.dto.LoginRequest
import com.rodojacto.api.dto.LoginResponse
import com.rodojacto.api.repository.CollaboratorRepository
import com.rodojacto.api.security.JwtService
import org.springframework.security.authentication.AuthenticationManager
import org.springframework.security.authentication.BadCredentialsException
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class AuthService(
    private val authenticationManager: AuthenticationManager,
    private val jwtService: JwtService,
    private val collaboratorRepository: CollaboratorRepository,
    private val passwordEncoder: PasswordEncoder
) {

    @Transactional(readOnly = true)
    fun login(request: LoginRequest): LoginResponse {
        val email = request.email ?: throw IllegalArgumentException("O e-mail é obrigatório.")
        val password = request.password ?: throw IllegalArgumentException("A senha é obrigatória.")

        val collaborator = collaboratorRepository.findByEmail(email)
            ?: throw BadCredentialsException("E-mail ou senha incorretos.")

        try {
            authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken(email, password)
            )
        } catch (e: Exception) {
            throw BadCredentialsException("E-mail ou senha incorretos.")
        }

        val token = jwtService.generateToken(
            userId = collaborator.id!!,
            email = collaborator.email,
            accessLevel = collaborator.accessLevel.name,
            organizationId = collaborator.organization?.id
        )

        return LoginResponse(
            token = token,
            id = collaborator.id!!,
            fullName = collaborator.fullName,
            email = collaborator.email,
            accessLevel = collaborator.accessLevel.name,
            organizationId = collaborator.organization?.id
        )
    }
}

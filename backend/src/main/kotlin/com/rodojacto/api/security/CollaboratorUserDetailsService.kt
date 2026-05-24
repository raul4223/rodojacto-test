package com.rodojacto.api.security

import com.rodojacto.api.repository.CollaboratorRepository
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.security.core.userdetails.UserDetailsService
import org.springframework.security.core.userdetails.UsernameNotFoundException
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class CollaboratorUserDetailsService(
    private val collaboratorRepository: CollaboratorRepository
) : UserDetailsService {

    @Transactional(readOnly = true)
    override fun loadUserByUsername(username: String): UserDetails {
        val collaborator = collaboratorRepository.findByEmail(username)
            ?: throw UsernameNotFoundException("Usuário não encontrado com o e-mail: $username")
        return CollaboratorDetails(collaborator)
    }
}

package com.rodojacto.api.security

import com.rodojacto.api.entity.Collaborator
import com.rodojacto.api.enums.AccessLevel
import com.rodojacto.api.exception.ForbiddenException
import org.springframework.security.core.context.SecurityContextHolder
import org.springframework.stereotype.Component

@Component
class SecurityUtils {

    fun getCurrentCollaborator(): Collaborator {
        val authentication = SecurityContextHolder.getContext().authentication
            ?: throw ForbiddenException("Usuário não autenticado.")
        
        val principal = authentication.principal
        if (principal is CollaboratorDetails) {
            return principal.collaborator
        }
        throw ForbiddenException("Sessão de usuário inválida.")
    }

    fun isManager(): Boolean {
        return getCurrentCollaborator().accessLevel == AccessLevel.MANAGER
    }

    fun isOperator(): Boolean {
        return getCurrentCollaborator().accessLevel == AccessLevel.OPERATOR
    }

    fun getOrganizationId(): Long? {
        return getCurrentCollaborator().organization?.id
    }

    fun checkManagerAccess() {
        if (!isManager()) {
            throw ForbiddenException("Apenas administradores (MANAGER) têm permissão para executar esta ação.")
        }
    }

    fun validateOperatorAccess(targetOrganizationId: Long?) {
        val current = getCurrentCollaborator()
        if (current.accessLevel == AccessLevel.OPERATOR) {
            if (current.organization?.id != targetOrganizationId) {
                throw ForbiddenException("Você não tem permissão para acessar dados de outra organização.")
            }
        }
    }
}

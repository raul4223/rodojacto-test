package com.rodojacto.api.security

import com.rodojacto.api.entity.Collaborator
import org.springframework.security.core.GrantedAuthority
import org.springframework.security.core.authority.SimpleGrantedAuthority
import org.springframework.security.core.userdetails.UserDetails

class CollaboratorDetails(
    val collaborator: Collaborator
) : UserDetails {

    override fun getAuthorities(): Collection<GrantedAuthority> {
        return listOf(SimpleGrantedAuthority("ROLE_" + collaborator.accessLevel.name))
    }

    override fun getPassword(): String {
        return collaborator.password
    }

    override fun getUsername(): String {
        return collaborator.email
    }

    override fun isAccountNonExpired(): Boolean = true

    override fun isAccountNonLocked(): Boolean = true

    override fun isCredentialsNonExpired(): Boolean = true

    override fun isEnabled(): Boolean = true
}

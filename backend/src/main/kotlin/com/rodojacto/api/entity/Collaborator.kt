package com.rodojacto.api.entity

import com.fasterxml.jackson.annotation.JsonIgnore
import com.rodojacto.api.enums.AccessLevel
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "collaborators")
class Collaborator(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @Column(name = "full_name", nullable = false)
    var fullName: String = "",

    @Column(name = "email", nullable = false, unique = true)
    var email: String = "",

    @Column(name = "password", nullable = false)
    var password: String = "",

    @Enumerated(EnumType.STRING)
    @Column(name = "access_level", nullable = false)
    var accessLevel: AccessLevel = AccessLevel.OPERATOR,

    @JsonIgnore
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "organization_id", nullable = false)
    var organization: Organization? = null,

    @Column(name = "created_at", nullable = false)
    var createdAt: LocalDateTime = LocalDateTime.now()
)

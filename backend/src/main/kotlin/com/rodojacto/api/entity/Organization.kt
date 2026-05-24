package com.rodojacto.api.entity

import com.fasterxml.jackson.annotation.JsonIgnore
import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "organizations")
class Organization(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    var id: Long? = null,

    @Column(name = "corporate_name", nullable = false, unique = true)
    var corporateName: String = "",

    @Column(name = "registration_code", nullable = false, unique = true)
    var registrationCode: String = "",

    @Column(name = "created_at", nullable = false)
    var createdAt: LocalDateTime = LocalDateTime.now(),

    @JsonIgnore
    @OneToMany(mappedBy = "organization", cascade = [CascadeType.ALL], orphanRemoval = true)
    var collaborators: MutableList<Collaborator> = mutableListOf(),

    @JsonIgnore
    @OneToMany(mappedBy = "organization", cascade = [CascadeType.ALL], orphanRemoval = true)
    var devices: MutableList<Device> = mutableListOf()
)

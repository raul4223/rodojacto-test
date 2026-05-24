package com.rodojacto.api.controller

import com.rodojacto.api.dto.OrganizationRequest
import com.rodojacto.api.dto.OrganizationResponse
import com.rodojacto.api.service.OrganizationService
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/organizations")
class OrganizationController(
    private val organizationService: OrganizationService
) {

    @GetMapping
    fun listAll(): ResponseEntity<List<OrganizationResponse>> {
        val list = organizationService.listAll()
        return ResponseEntity.ok(list)
    }

    @GetMapping("/{id}")
    fun findById(@PathVariable id: Long): ResponseEntity<OrganizationResponse> {
        val response = organizationService.findById(id)
        return ResponseEntity.ok(response)
    }

    @PostMapping
    fun create(@RequestBody request: OrganizationRequest): ResponseEntity<OrganizationResponse> {
        val response = organizationService.create(request)
        return ResponseEntity.status(HttpStatus.CREATED).body(response)
    }

    @PatchMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @RequestBody request: OrganizationRequest
    ): ResponseEntity<OrganizationResponse> {
        val response = organizationService.update(id, request)
        return ResponseEntity.ok(response)
    }

    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long): ResponseEntity<Void> {
        organizationService.delete(id)
        return ResponseEntity.noContent().build()
    }
}

package com.rodojacto.api.controller

import com.rodojacto.api.dto.CollaboratorRequest
import com.rodojacto.api.dto.CollaboratorResponse
import com.rodojacto.api.service.CollaboratorService
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/collaborators")
class CollaboratorController(
    private val collaboratorService: CollaboratorService
) {

    @GetMapping
    fun listAll(): ResponseEntity<List<CollaboratorResponse>> {
        val list = collaboratorService.listAll()
        return ResponseEntity.ok(list)
    }

    @GetMapping("/{id}")
    fun findById(@PathVariable id: Long): ResponseEntity<CollaboratorResponse> {
        val response = collaboratorService.findById(id)
        return ResponseEntity.ok(response)
    }

    @PostMapping
    fun create(@RequestBody request: CollaboratorRequest): ResponseEntity<CollaboratorResponse> {
        val response = collaboratorService.create(request)
        return ResponseEntity.status(HttpStatus.CREATED).body(response)
    }

    @PatchMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @RequestBody request: CollaboratorRequest
    ): ResponseEntity<CollaboratorResponse> {
        val response = collaboratorService.update(id, request)
        return ResponseEntity.ok(response)
    }

    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long): ResponseEntity<Void> {
        collaboratorService.delete(id)
        return ResponseEntity.noContent().build()
    }
}

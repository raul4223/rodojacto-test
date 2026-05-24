package com.rodojacto.api.controller

import com.rodojacto.api.dto.DeviceRequest
import com.rodojacto.api.dto.DeviceResponse
import com.rodojacto.api.service.DeviceService
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/devices")
class DeviceController(
    private val deviceService: DeviceService
) {

    @GetMapping
    fun listAll(): ResponseEntity<List<DeviceResponse>> {
        val list = deviceService.listAll()
        return ResponseEntity.ok(list)
    }

    @GetMapping("/{id}")
    fun findById(@PathVariable id: Long): ResponseEntity<DeviceResponse> {
        val response = deviceService.findById(id)
        return ResponseEntity.ok(response)
    }

    @PostMapping
    fun create(@RequestBody request: DeviceRequest): ResponseEntity<DeviceResponse> {
        val response = deviceService.create(request)
        return ResponseEntity.status(HttpStatus.CREATED).body(response)
    }

    @PatchMapping("/{id}")
    fun update(
        @PathVariable id: Long,
        @RequestBody request: DeviceRequest
    ): ResponseEntity<DeviceResponse> {
        val response = deviceService.update(id, request)
        return ResponseEntity.ok(response)
    }

    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Long): ResponseEntity<Void> {
        deviceService.delete(id)
        return ResponseEntity.noContent().build()
    }
}

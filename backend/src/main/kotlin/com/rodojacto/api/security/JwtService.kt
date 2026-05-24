package com.rodojacto.api.security

import io.jsonwebtoken.Claims
import io.jsonwebtoken.Jwts
import io.jsonwebtoken.security.Keys
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Service
import java.util.*
import javax.crypto.SecretKey

@Service
class JwtService(
    @Value("\${app.jwt.secret}")
    private val secret: String,

    @Value("\${app.jwt.expiration}")
    private val expirationMs: Long
) {
    private val signingKey: SecretKey by lazy {
        Keys.hmacShaKeyFor(secret.toByteArray(Charsets.UTF_8))
    }

    fun generateToken(
        userId: Long,
        email: String,
        accessLevel: String,
        organizationId: Long?
    ): String {
        val claims = mapOf(
            "userId" to userId,
            "accessLevel" to accessLevel,
            "organizationId" to organizationId
        )

        val now = Date()
        val expiryDate = Date(now.time + expirationMs)

        return Jwts.builder()
            .claims(claims)
            .subject(email)
            .issuedAt(now)
            .expiration(expiryDate)
            .signWith(signingKey)
            .compact()
    }

    fun validateToken(token: String): Boolean {
        return try {
            val claims = getClaims(token)
            !claims.expiration.before(Date())
        } catch (e: Exception) {
            false
        }
    }

    fun getClaims(token: String): Claims {
        return Jwts.parser()
            .verifyWith(signingKey)
            .build()
            .parseSignedClaims(token)
            .payload
    }

    fun getEmail(token: String): String {
        return getClaims(token).subject
    }

    fun getAccessLevel(token: String): String? {
        return getClaims(token)["accessLevel"] as? String
    }

    fun getOrganizationId(token: String): Long? {
        val claim = getClaims(token)["organizationId"]
        return when (claim) {
            is Number -> claim.toLong()
            else -> null
        }
    }

    fun getUserId(token: String): Long? {
        val claim = getClaims(token)["userId"]
        return when (claim) {
            is Number -> claim.toLong()
            else -> null
        }
    }
}

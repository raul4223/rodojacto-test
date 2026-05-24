package com.rodojacto.api

import org.junit.jupiter.api.Disabled
import org.junit.jupiter.api.Test
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest
@Disabled("Desabilitado para permitir testes do mvnw sem conexao de banco real")
class ApiApplicationTests {

	@Test
	fun contextLoads() {
	}

}

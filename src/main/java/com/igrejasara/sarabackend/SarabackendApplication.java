package com.igrejasara.sarabackend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class SarabackendApplication {

	public static void main(String[] args) {
		if (args.length == 1 && "--desktop".equals(args[0])) {
			AplicativoLocal.abrir();
			return;
		}
		SpringApplication.run(SarabackendApplication.class, args);
	}

}

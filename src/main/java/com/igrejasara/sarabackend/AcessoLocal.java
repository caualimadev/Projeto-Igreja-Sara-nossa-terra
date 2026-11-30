package com.igrejasara.sarabackend;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Profile("desktop")
@Order(Ordered.HIGHEST_PRECEDENCE)
class AcessoLocal implements Filter {
    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {
        var entrada = (HttpServletRequest) request;
        var saida = (HttpServletResponse) response;
        String host = "127.0.0.1:" + entrada.getLocalPort();
        String origem = entrada.getHeader("Origin");
        if (!host.equals(entrada.getHeader("Host")) || (origem != null && !origem.equals("http://" + host))) {
            saida.sendError(HttpServletResponse.SC_FORBIDDEN);
            return;
        }
        saida.setHeader("X-Sistema-Sara", "local");
        saida.setHeader("Content-Security-Policy", "frame-ancestors 'none'; style-src 'self' 'unsafe-inline'; connect-src 'self'");
        chain.doFilter(request, response);
    }
}

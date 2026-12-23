# Funções de apoio dos projetos de Econometria II.
# Os cálculos são os do R (lm, vcov, vcovHC...); aqui só se organiza a saída.

# números publicados num artigo, para entrar na mesma tabela dos modelos estimados
publicado <- function(coef, ep = NULL, n = NA, r2 = NA)
  structure(list(coef = coef, ep = ep, n = n, r2 = r2), class = "publicado")

# modelos lado a lado: coeficiente em cima, erro-padrão entre parênteses embaixo
# so = coeficientes a mostrar, na ordem; ep = lista com outra matriz de covariância para o modelo de mesmo nome
tabela <- function(..., so = NULL, ep = list(), casas = 3) {
  modelos <- list(...)
  partes <- lapply(seq_along(modelos), function(j) {
    m <- modelos[[j]]; nome <- names(modelos)[j]
    if (inherits(m, "publicado")) return(m)
    b <- coef(m); b <- b[!is.na(b)]
    V <- if (is.null(ep[[nome]])) vcov(m) else ep[[nome]]
    r2 <- summary(m)$r.squared
    list(coef = b, ep = setNames(sqrt(diag(V)), rownames(V))[names(b)], n = nobs(m), r2 = if (is.null(r2)) NA else r2[[1]])
  })
  linhas <- unique(unlist(lapply(partes, function(p) names(p$coef))))
  if (!is.null(so)) linhas <- so[so %in% linhas]
  num <- function(x, d = casas) if (length(x) == 0 || is.na(x)) "" else formatC(x, format = "f", digits = d, big.mark = "")
  corpo <- sapply(partes, function(p) c(
    unlist(lapply(linhas, function(l) {
      s <- if (is.null(p$ep)) NA else p$ep[l]
      c(num(p$coef[l]), if (is.na(p$coef[l]) || is.na(s)) "" else paste0("(", num(s), ")"))
    })), num(p$n, 0), num(p$r2, 3)))
  rotulos <- c(rbind(linhas, ""), "n", "R²")
  esq <- format(c("", rotulos))
  cols <- sapply(seq_along(partes), function(j) format(c(names(modelos)[j], corpo[, j]), justify = "right"))
  cat(paste0(esq, apply(cols, 1, function(x) paste0("   ", x, collapse = ""))), sep = "\n")
  invisible(NULL)
}

# fator de inflação da variância: 1 / (1 - R²) da regressão de cada variável contra as outras
vif <- function(modelo) {
  X <- model.matrix(modelo)[, -1, drop = FALSE]
  v <- diag(solve(cor(X))); names(v) <- colnames(X); v
}

# aparência dos gráficos: azul para os dados, verde para o que foi estimado
azul <- "#1E2761"; verde <- "#169B56"
if (requireNamespace("ggplot2", quietly = TRUE)) ggplot2::theme_set(ggplot2::theme_minimal(base_size = 13))

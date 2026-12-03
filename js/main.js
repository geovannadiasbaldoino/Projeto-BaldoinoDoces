document.addEventListener("DOMContentLoaded", () => {
    /* ============================================================
       1. PRÉ-LOADER (~5s) + POP-UP NEWSLETTER
       ============================================================ */
    const preloader = document.getElementById("preloader");
    const popupNewsletter = document.getElementById("popup-newsletter");
    const fecharNewsletter = document.getElementById("fechar-newsletter");
    const formNewsletter = document.getElementById("form-newsletter");

    if (preloader) {
        setTimeout(() => {
            preloader.classList.add("oculto");

            // Abre o pop-up da newsletter logo após o pré-loader (1x por sessão)
            if (popupNewsletter && !sessionStorage.getItem("baldoino_newsletter_exibida")) {
                popupNewsletter.hidden = false;
                sessionStorage.setItem("baldoino_newsletter_exibida", "true");
            }
        }, 5000);
    }

    if (fecharNewsletter && popupNewsletter) {
        fecharNewsletter.addEventListener("click", () => {
            popupNewsletter.hidden = true;
        });
    }

    

    if (formNewsletter && popupNewsletter) {
        formNewsletter.addEventListener("submit", (e) => {
            e.preventDefault();
            const dadosLead = {
                nome: document.getElementById("news-nome").value,
                email: document.getElementById("news-email").value,
                nascimento: document.getElementById("news-nascimento").value,
                dataCadastro: new Date().toISOString()
            };

            // Salva localmente para futura integração com o painel administrativo
            const leadsSalvos = JSON.parse(localStorage.getItem("baldoino_leads") || "[]");
            leadsSalvos.push(dadosLead);
            localStorage.setItem("baldoino_leads", JSON.stringify(leadsSalvos));

            popupNewsletter.hidden = true;
            formNewsletter.reset();
        });
    }

    /* ============================================================
       MENU HAMBÚRGUER (MOBILE)
       ============================================================ */
    const btnMenuMobile = document.getElementById("btn-menu-mobile");
    const siteNavPrincipal = document.getElementById("site-nav-principal");

    if (btnMenuMobile && siteNavPrincipal) {
        btnMenuMobile.addEventListener("click", () => {
            const aberto = btnMenuMobile.getAttribute("aria-expanded") === "true";
            btnMenuMobile.setAttribute("aria-expanded", String(!aberto));
            siteNavPrincipal.classList.toggle("aberto", !aberto);
        });

        // Fecha o menu ao clicar em algum link ou se a tela voltar para desktop
        siteNavPrincipal.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                btnMenuMobile.setAttribute("aria-expanded", "false");
                siteNavPrincipal.classList.remove("aberto");
            });
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 960) {
                btnMenuMobile.setAttribute("aria-expanded", "false");
                siteNavPrincipal.classList.remove("aberto");
            }
        });
    }

    /* ============================================================
       MODAL DO CARRINHO: + / - / EXCLUIR / OBS / WHATSAPP
       ============================================================ */
    const btnCarrinho = document.getElementById("btn-carrinho");
    const modalCarrinho = document.getElementById("modal-carrinho");
    const fecharCarrinho = document.getElementById("fechar-carrinho");
    const listaItensCarrinho = document.getElementById("lista-itens-carrinho");
    const totalCarrinhoEl = document.getElementById("total-carrinho");
    const obsCarrinhoInput = document.getElementById("obs-carrinho");
    const btnEnviarWhatsappCarrinho = document.getElementById("btn-enviar-whatsapp-carrinho");

    const formatarMoeda = (valor) =>
        Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

    const renderizarCarrinho = () => {
        if (!listaItensCarrinho || !totalCarrinhoEl) return;

        carrinho = JSON.parse(localStorage.getItem("baldoino_carrinho") || "[]");
        atualizarContadorCarrinho();

        const vazio = carrinho.length === 0;

        // Esconde botão do WhatsApp, observações e total quando o carrinho está vazio
        if (btnEnviarWhatsappCarrinho) {
            btnEnviarWhatsappCarrinho.hidden = vazio;
        }
        if (obsCarrinhoInput) {
            const wrapperObs = obsCarrinhoInput.closest(".carrinho-obs") || obsCarrinhoInput;
            wrapperObs.hidden = vazio;
        }
        if (totalCarrinhoEl) {
            const wrapperTotal = totalCarrinhoEl.closest(".total-carrinho") || totalCarrinhoEl;
            wrapperTotal.hidden = vazio;
        }

        if (vazio) {
            listaItensCarrinho.innerHTML = `<p class="carrinho-vazio">Seu carrinho está vazio no momento.</p>`;
            return;
        }

        let total = 0;
        listaItensCarrinho.innerHTML = carrinho
            .map((item, index) => {
                const subtotal = item.preco * item.quantidade;
                total += subtotal;

                return `
                    <div class="item-carrinho-linha" data-index="${index}">
                        <div class="item-carrinho-info">
                            <span class="item-carrinho-nome">${item.nome}</span>
                            <span class="item-carrinho-preco">${formatarMoeda(item.preco)} cada • ${formatarMoeda(subtotal)}</span>
                        </div>
                        <div class="item-carrinho-controles">
                            <button type="button" class="btn-qtd-carrinho btn-dec" aria-label="Diminuir quantidade">−</button>
                            <span class="qtd-carrinho-valor">${item.quantidade}</span>
                            <button type="button" class="btn-qtd-carrinho btn-inc" aria-label="Aumentar quantidade">+</button>
                            <button type="button" class="btn-remover-item" aria-label="Remover item">&times;</button>
                        </div>
                    </div>
                `;
            })
            .join("");

        totalCarrinhoEl.textContent = formatarMoeda(total);
    };

    if (listaItensCarrinho) {
        listaItensCarrinho.addEventListener("click", (e) => {
            const linha = e.target.closest(".item-carrinho-linha");
            if (!linha) return;
            const idx = Number(linha.dataset.index);
            if (!carrinho[idx]) return;

            if (e.target.classList.contains("btn-inc")) {
                carrinho[idx].quantidade += 1;
            } else if (e.target.classList.contains("btn-dec")) {
                if (carrinho[idx].quantidade > 1) {
                    carrinho[idx].quantidade -= 1;
                } else {
                    carrinho.splice(idx, 1);
                }
            } else if (e.target.classList.contains("btn-remover-item")) {
                carrinho.splice(idx, 1);
            } else {
                return;
            }

            localStorage.setItem("baldoino_carrinho", JSON.stringify(carrinho));
            renderizarCarrinho();
        });
    }

    if (btnCarrinho && modalCarrinho) {
        btnCarrinho.addEventListener("click", (e) => {
            e.preventDefault();
            renderizarCarrinho();
            modalCarrinho.hidden = false;
        });
    }

    if (fecharCarrinho && modalCarrinho) {
        fecharCarrinho.addEventListener("click", () => {
            modalCarrinho.hidden = true;
        });
    }

    if (btnEnviarWhatsappCarrinho) {
        btnEnviarWhatsappCarrinho.addEventListener("click", () => {
            carrinho = JSON.parse(localStorage.getItem("baldoino_carrinho") || "[]");
            if (carrinho.length === 0) return;

            const total = carrinho.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
            const linhasItens = carrinho.map(
                (item) => `• ${item.quantidade}x ${item.nome} (${formatarMoeda(item.preco * item.quantidade)})`
            );
            const obs = obsCarrinhoInput?.value.trim() || "Nenhuma";

            const mensagem = [
                "Olá, Baldoino Doces! Gostaria de fazer este pedido:",
                ...linhasItens,
                `Total: ${formatarMoeda(total)}`,
                `Observações: ${obs}`
            ].join("\n");

            const telefoneWhatsApp = "5511999999999";
            window.open(
                `https://wa.me/${telefoneWhatsApp}?text=${encodeURIComponent(mensagem)}`,
                "_blank",
                "noopener,noreferrer"
            );
        });
    }

    /* ============================================================
       2. BANNER SAZONAL EDITÁVEL (SINCRONIZADO COM O ADMIN)
       ============================================================ */
    const bannerSazonal = document.getElementById("banner-sazonal");
    const configSalva = JSON.parse(localStorage.getItem("baldoino_banner_config") || "null");

    if (bannerSazonal && configSalva) {
        bannerSazonal.dataset.ativo = configSalva.ativo ? "true" : "false";
        if (configSalva.titulo) {
            document.getElementById("banner-titulo").textContent = configSalva.titulo;
        }
        if (configSalva.subtitulo) {
            document.getElementById("banner-subtitulo").textContent = configSalva.subtitulo;
        }
        if (configSalva.imagem) {
            document.getElementById("banner-imagem").src = configSalva.imagem;
        }
    }

    /* ============================================================
       3. NOSSA DOCE HISTÓRIA: ESTRADA TRACEJADA + MOTINHA NO SCROLL
       ============================================================ */
    const secaoHistoria = document.querySelector(".scroll-historia");
    const caminhoHistoria = document.getElementById("caminho-historia");
    const caminhoMascara = document.getElementById("caminho-mascara");
    const motinhaSvg = document.getElementById("motinha-svg");
    const motinhaCorpoAngulo = document.getElementById("motinha-corpo-angulo");
    const motinhaEspelho = document.getElementById("motinha-espelho");
    const rodaTraseira = document.getElementById("roda-traseira");
    const rodaDianteira = document.getElementById("roda-dianteira");

    if (secaoHistoria && caminhoHistoria && motinhaSvg) {
        const comprimentoTotal = caminhoHistoria.getTotalLength();

        if (caminhoMascara) {
            caminhoMascara.style.strokeDasharray = `${comprimentoTotal}`;
            caminhoMascara.style.strokeDashoffset = `${comprimentoTotal}`;
        }

        // Escala visual da motinha dentro do viewBox 1200x1800
        const escalaMoto = 1.35;

        const atualizarTrilhoEMotinha = () => {
            const rect = secaoHistoria.getBoundingClientRect();
            const alturaJanela = window.innerHeight;

            const inicio = alturaJanela * 0.72;
            const fim = -rect.height + alturaJanela * 0.35;
            const progressoBruto = (inicio - rect.top) / (inicio - fim);
            const progresso = Math.min(Math.max(progressoBruto, 0), 1);

            const distanciaAtual = comprimentoTotal * progresso;

            if (caminhoMascara) {
                caminhoMascara.style.strokeDashoffset = `${comprimentoTotal - distanciaAtual}`;
            }

            // Ponto exato na curva (mesmo sistema de coordenadas do SVG)
            const ponto = caminhoHistoria.getPointAtLength(distanciaAtual);
            const delta = 5;
            const pAntes = caminhoHistoria.getPointAtLength(Math.max(0, distanciaAtual - delta));
            const pDepois = caminhoHistoria.getPointAtLength(Math.min(comprimentoTotal, distanciaAtual + delta));

            const dx = pDepois.x - pAntes.x;
            const dy = pDepois.y - pAntes.y;

            const indoParaEsquerda = dx < -0.2;
            let angulo = Math.atan2(dy, dx) * (180 / Math.PI);

            if (indoParaEsquerda) {
                angulo = angulo > 0 ? angulo - 180 : angulo + 180;
            }

            // Posiciona exatamente no ponto da linha
            motinhaSvg.setAttribute(
                "transform",
                `translate(${ponto.x.toFixed(1)}, ${ponto.y.toFixed(1)}) scale(${escalaMoto})`
            );

            // Rotaciona acompanhando a inclinação do trilho
            if (motinhaCorpoAngulo) {
                motinhaCorpoAngulo.setAttribute("transform", `rotate(${angulo.toFixed(1)})`);
            }

            // Espelha para esquerda/direita mantendo a base dos pneus (61, 79) colada no ponto (0, 0)
            if (motinhaEspelho) {
                if (indoParaEsquerda) {
                    motinhaEspelho.setAttribute("transform", "translate(61, -79) scale(-1, 1)");
                } else {
                    motinhaEspelho.setAttribute("transform", "translate(-61, -79) scale(1, 1)");
                }
            }
        };

        window.addEventListener("scroll", () => requestAnimationFrame(atualizarTrilhoEMotinha), { passive: true });
        window.addEventListener("resize", atualizarTrilhoEMotinha);
        atualizarTrilhoEMotinha();
    }

    /* ============================================================
       4. OLHINHOS DO MASCOTE SEGUINDO O CURSOR (DESKTOP)
       ============================================================ */
    const olhos = document.querySelectorAll(".olho");

    if (olhos.length > 0) {
        window.addEventListener("mousemove", (e) => {
            if (window.innerWidth < 960) return;

            olhos.forEach((olho) => {
                const pupila = olho.querySelector(".pupila");
                if (!pupila) return;

                const rect = olho.getBoundingClientRect();
                const centroX = rect.left + rect.width / 2;
                const centroY = rect.top + rect.height / 2;

                const angulo = Math.atan2(e.clientY - centroY, e.clientX - centroX);
                const raioMax = 10;
                const moveX = Math.cos(angulo) * raioMax;
                const moveY = Math.sin(angulo) * raioMax;

                pupila.style.transform = `translate(${moveX}px, ${moveY}px)`;
            });
        });
    }

    /* ============================================================
       5. CARROSSEL INFINITO DE QUALIDADE (DUPLICAÇÃO AUTOMÁTICA)
       ============================================================ */
    const containerCarrossel = document.querySelector(".container-carrossel");
    if (containerCarrossel) {
        // Duplica os itens para criar um loop contínuo sem saltos
        containerCarrossel.innerHTML += containerCarrossel.innerHTML;
    }

    /* ============================================================
       6. POP-UP DE SAÍDA (EXIT INTENT NO TOPO DA TELA)
       ============================================================ */
    const popupSaida = document.getElementById("popup-saida");
    const fecharSaida = document.getElementById("fechar-saida");

    if (popupSaida) {
        document.addEventListener("mouseleave", (e) => {
            const newsletterAberta = popupNewsletter && !popupNewsletter.hidden;
            const jaExibiuSaida = sessionStorage.getItem("baldoino_saida_exibida");

            if (e.clientY <= 10 && !newsletterAberta && !jaExibiuSaida) {
                popupSaida.hidden = false;
                sessionStorage.setItem("baldoino_saida_exibida", "true");
            }
        });
    }

    if (fecharSaida && popupSaida) {
        fecharSaida.addEventListener("click", () => {
            popupSaida.hidden = true;
        });
    }
});

/* ============================================================
       7. FILTRO, PAGINAÇÃO EM "TODOS" + CARRINHO (2PRODUTOS)
       ============================================================ */
    const botoesFiltro = document.querySelectorAll(".filtro-btn");
    const listaProdutosEl = document.getElementById("lista-produtos");
    const mensagemSemProdutos = document.getElementById("mensagem-sem-produtos");
    const contadorCarrinho = document.getElementById("contador-carrinho");

    const paginacaoContainer = document.getElementById("paginacao-container");
    const paginacaoLista = document.getElementById("paginacao-lista");
    const infoPaginacao = document.getElementById("info-paginacao");
    const secaoCatalogo = document.getElementById("catalogo-produtos");

    const ITENS_POR_PAGINA = 6; // Altere aqui quantos produtos aparecem por página em "Todos"
    let categoriaAtual = "todos";
    let paginaAtual = 1;

    let carrinho = JSON.parse(localStorage.getItem("baldoino_carrinho") || "[]");

    const atualizarContadorCarrinho = () => {
        if (!contadorCarrinho) return;
        const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
        contadorCarrinho.textContent = totalItens;
    };

    const registrarCliqueCarrinho = (botao) => {
        botao.addEventListener("click", () => {
            const card = botao.closest(".card-produto");
            if (!card) return;

            const nome = card.dataset.nome || "Doce Baldoino";
            const preco = parseFloat(card.dataset.preco || "0");

            const existente = carrinho.find((item) => item.nome === nome);
            if (existente) {
                existente.quantidade += 1;
            } else {
                carrinho.push({ nome, preco, quantidade: 1 });
            }

            localStorage.setItem("baldoino_carrinho", JSON.stringify(carrinho));
            atualizarContadorCarrinho();

            const textoOriginal = botao.textContent;
            botao.textContent = "Adicionado!";
            setTimeout(() => {
                botao.textContent = textoOriginal;
            }, 1100);
        });
    };

    document.querySelectorAll(".btn-add-carrinho").forEach(registrarCliqueCarrinho);
    atualizarContadorCarrinho();

    const criarBotaoPaginacao = (rotulo, paginaAlvo, { ativo = false, desabilitado = false, ariaLabel = "" } = {}) => {
        const li = document.createElement("li");
        li.className = "paginacao-item";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `paginacao-btn${ativo ? " ativo" : ""}`;
        btn.textContent = rotulo;
        btn.disabled = desabilitado;
        if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
        if (ativo) btn.setAttribute("aria-current", "page");

        btn.addEventListener("click", () => {
            paginaAtual = paginaAlvo;
            atualizarCatalogo({ rolarParaTopo: true });
        });

        li.appendChild(btn);
        return li;
    };

    const renderizarPaginacao = (totalItensFiltrados) => {
        if (!paginacaoContainer || !paginacaoLista) return;

        const totalPaginas = Math.ceil(totalItensFiltrados / ITENS_POR_PAGINA);

        // Esconde a paginação apenas quando tudo cabe em uma única página
        if (totalPaginas <= 1) {
            paginacaoContainer.hidden = true;
            paginacaoLista.innerHTML = "";
            if (infoPaginacao) infoPaginacao.textContent = "";
            return;
        }

        paginacaoContainer.hidden = false;
        paginacaoLista.innerHTML = "";

        // Botão "Anterior"
        paginacaoLista.appendChild(
            criarBotaoPaginacao("‹", paginaAtual - 1, {
                desabilitado: paginaAtual <= 1,
                ariaLabel: "Página anterior"
            })
        );

        // Números das páginas
        for (let i = 1; i <= totalPaginas; i++) {
            paginacaoLista.appendChild(
                criarBotaoPaginacao(String(i), i, {
                    ativo: i === paginaAtual,
                    ariaLabel: `Ir para página ${i}`
                })
            );
        }

        // Botão "Próxima"
        paginacaoLista.appendChild(
            criarBotaoPaginacao("›", paginaAtual + 1, {
                desabilitado: paginaAtual >= totalPaginas,
                ariaLabel: "Próxima página"
            })
        );

        if (infoPaginacao) {
            const inicio = (paginaAtual - 1) * ITENS_POR_PAGINA + 1;
            const fim = Math.min(paginaAtual * ITENS_POR_PAGINA, totalItensFiltrados);
            infoPaginacao.textContent = `Mostrando ${inicio}–${fim} de ${totalItensFiltrados} doces (Página ${paginaAtual} de ${totalPaginas})`;
        }
    };

    const atualizarCatalogo = ({ rolarParaTopo = false } = {}) => {
        if (!listaProdutosEl) return;

        const itens = Array.from(listaProdutosEl.querySelectorAll(".item-produto"));
        const itensDaCategoria = itens.filter(
            (item) => categoriaAtual === "todos" || item.dataset.categoria === categoriaAtual
        );

        const totalPaginas = Math.max(1, Math.ceil(itensDaCategoria.length / ITENS_POR_PAGINA));
        if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;

        const indiceInicial = (paginaAtual - 1) * ITENS_POR_PAGINA;
        const indiceFinal = indiceInicial + ITENS_POR_PAGINA;

        // Esconde todos primeiro e exibe apenas os da página atual dentro da categoria escolhida
        itens.forEach((item) => {
            item.hidden = true;
        });

        itensDaCategoria.slice(indiceInicial, indiceFinal).forEach((item) => {
            item.hidden = false;
        });

        renderizarPaginacao(itensDaCategoria.length);

        if (mensagemSemProdutos) {
            mensagemSemProdutos.hidden = itensDaCategoria.length > 0;
        }

        if (rolarParaTopo && secaoCatalogo) {
            secaoCatalogo.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    if (botoesFiltro.length > 0) {
        botoesFiltro.forEach((botao) => {
            botao.addEventListener("click", () => {
                categoriaAtual = botao.dataset.filtro || "todos";
                paginaAtual = 1;

                botoesFiltro.forEach((btn) => btn.classList.remove("filtro-ativo"));
                botao.classList.add("filtro-ativo");

                atualizarCatalogo();
            });
        });
    }

    // Gancho pronto para quando você buscar os produtos do banco de dados / API
    window.BaldoinoCatalogo = {
        carregarProdutos(produtos = []) {
            if (!listaProdutosEl || !Array.isArray(produtos)) return;

            listaProdutosEl.innerHTML = produtos
                .map((prod) => {
                    const precoNum = Number(prod.preco || 0);
                    const precoFormatado = precoNum.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL"
                    });

                    return `
                        <li class="item-produto" data-categoria="${prod.categoria || "todos"}">
                            <article class="card-produto" data-nome="${prod.nome || ""}" data-preco="${precoNum.toFixed(2)}">
                                <figure class="card-produto-midia">
                                    <img src="${prod.imagem || ""}" alt="${prod.nome || "Doce Baldoino"}">
                                </figure>
                                <div class="informacoes-produto">
                                    <h3>${prod.nome || ""}</h3>
                                    <p class="descricao-produto">${prod.descricao || ""}</p>
                                    <p class="preco">${precoFormatado}</p>
                                    <button type="button" class="btn-primario btn-add-carrinho">Adicionar ao carrinho</button>
                                </div>
                            </article>
                        </li>
                    `;
                })
                .join("");

            listaProdutosEl.querySelectorAll(".btn-add-carrinho").forEach(registrarCliqueCarrinho);
            paginaAtual = 1;
            atualizarCatalogo();
        }
    };

    atualizarCatalogo();

    /* ============================================================
       8. PERSONALIZAR BOLO INTERATIVO + ENVIO PARA WHATSAPP
       ============================================================ */
    const btnPersonalizar = document.getElementById("btn-personalizar");
    const areaPersonalizacao = document.getElementById("area-personalizacao");
    const formBolo = document.getElementById("form-bolo");
    const resumoBoloLive = document.getElementById("resumo-bolo-live");
    const camadasBoloSvg = document.getElementById("camadas-bolo");

    // Stepper de peso (mínimo 1.0 kg, passo 0.5 kg)
    const btnDiminuirPeso = document.getElementById("btn-diminuir-peso");
    const btnAumentarPeso = document.getElementById("btn-aumentar-peso");
    const visorPeso = document.getElementById("visor-peso");
    const inputPeso = document.getElementById("peso");
    let pesoAtual = 1.0;

    const atualizarPesoUI = () => {
        if (!visorPeso || !inputPeso) return;
        visorPeso.textContent = `${pesoAtual.toFixed(1).replace(".", ",")} kg`;
        inputPeso.value = pesoAtual.toFixed(1);
        if (btnDiminuirPeso) {
            btnDiminuirPeso.disabled = pesoAtual <= 1.0;
        }
    };

    if (btnDiminuirPeso && btnAumentarPeso) {
        btnDiminuirPeso.addEventListener("click", () => {
            if (pesoAtual > 1.0) {
                pesoAtual = Math.round((pesoAtual - 0.5) * 10) / 10;
                atualizarPesoUI();
                renderizarBolo();
            }
        });

        btnAumentarPeso.addEventListener("click", () => {
            pesoAtual = Math.round((pesoAtual + 0.5) * 10) / 10;
            atualizarPesoUI();
            renderizarBolo();
        });
        atualizarPesoUI();
    }

    if (btnPersonalizar && areaPersonalizacao) {
        btnPersonalizar.addEventListener("click", () => {
            const expandido = btnPersonalizar.getAttribute("aria-expanded") === "true";
            btnPersonalizar.setAttribute("aria-expanded", String(!expandido));
            areaPersonalizacao.hidden = expandido;
        });
    }

    // Cores para cada massa e recheio no desenho
    const CORES_MASSA = {
        "Chocolate": { frente: "#5A3825", topo: "#704832" },
        "Baunilha": { frente: "#E6C587", topo: "#F2D7A0" },
        "Red Velvet": { frente: "#9E2A2B", topo: "#B83739" },
        "Outro": { frente: "#C19746", topo: "#D4AC5D" },
        "": { frente: "#D9C39E", topo: "#E8D5B5" }
    };

    const CORES_RECHEIO = {
        "Brigadeiro": "#3B2216",
        "Ninho": "#FFF8E7",
        "Morango": "#E05A7A",
        "Doce de Leite": "#B56E33",
        "Outro": "#909B7E"
    };

    // Helper para desenhar uma camada no formato escolhido (Redondo, Quadrado, Retangular, Outro)
    const criarSvgCamada = (formato, y, altura, corFrente, corTopo, escalaLargura = 1) => {
        const larguraBase =
            formato === "Retangular" ? 210 :
            formato === "Quadrado" ? 176 :
            184;
        const largura = larguraBase * escalaLargura;
        const x = 180 - largura / 2;

        if (formato === "Quadrado" || formato === "Retangular") {
            const inclinacao = 14;
            return `
                <g class="camada-animada">
                    <rect x="${x}" y="${y}" width="${largura}" height="${altura}" rx="4" fill="${corFrente}" />
                    <polygon points="${x},${y} ${x + inclinacao},${y - 12} ${x + largura - inclinacao},${y - 12} ${x + largura},${y}" fill="${corTopo}" />
                </g>
            `;
        }

        // Redondo ou Outro (cilindro ilustrativo)
        const rx = largura / 2;
        const ry = 15;
        return `
            <g class="camada-animada">
                <rect x="${x}" y="${y}" width="${largura}" height="${altura}" fill="${corFrente}" />
                <ellipse cx="180" cy="${y + altura}" rx="${rx}" ry="${ry}" fill="${corFrente}" />
                <ellipse cx="180" cy="${y}" rx="${rx}" ry="${ry}" fill="${corTopo}" />
            </g>
        `;
    };

    const alternarCampoOutro = (ativo, boxId, inputId) => {
        const box = document.getElementById(boxId);
        const input = document.getElementById(inputId);
        if (!box || !input) return;
        box.hidden = !ativo;
        input.required = ativo;
    };

    const obterValorComOutro = (valorBase, inputOutroId) => {
        if (valorBase !== "Outro") return valorBase;
        const textoCustom = document.getElementById(inputOutroId)?.value.trim();
        return textoCustom ? `Outro (${textoCustom})` : "Outro (a definir)";
    };

    const renderizarBolo = () => {
        if (!formBolo) return;

        const formatoRadio = formBolo.querySelector('input[name="formato"]:checked')?.value || "Redondo";
        const massa = document.getElementById("massa")?.value || "";
        const recheio1 = document.getElementById("recheio1")?.value || "";
        const recheio2 = document.getElementById("recheio2")?.value || "";
        const estiloDecoracao = document.getElementById("estilo-decoracao")?.value || "sem-cobertura";

        // Mostra/esconde caixas de texto "Outro"
        alternarCampoOutro(formatoRadio === "Outro", "box-formato-outro", "formato-outro");
        alternarCampoOutro(massa === "Outro", "box-massa-outro", "massa-outro");
        alternarCampoOutro(recheio1 === "Outro", "box-recheio1-outro", "recheio1-outro");
        alternarCampoOutro(recheio2 === "Outro", "box-recheio2-outro", "recheio2-outro");

        // Montagem camada por camada no SVG
        if (camadasBoloSvg) {
            const corMassa = CORES_MASSA[massa] || CORES_MASSA[""];
            const escalaPeso = Math.min(1 + (pesoAtual - 1) * 0.06, 1.24);
            let yAtual = 232;
            let htmlSvg = "";

            // 1º Disco de massa (sempre aparece ao iniciar)
            htmlSvg += criarSvgCamada(formatoRadio, yAtual, 28, corMassa.frente, corMassa.topo, escalaPeso);

            // Se escolheu 1º recheio: adiciona camada de recheio + 2º disco de massa
            if (recheio1) {
                yAtual -= 11;
                const corR1 = CORES_RECHEIO[recheio1] || "#FFF8E7";
                htmlSvg += criarSvgCamada(formatoRadio, yAtual, 11, corR1, corR1, escalaPeso * 0.98);

                yAtual -= 26;
                htmlSvg += criarSvgCamada(formatoRadio, yAtual, 26, corMassa.frente, corMassa.topo, escalaPeso);
            }

            // Se escolheu 2º recheio: adiciona camada do 2º recheio + 3º disco de massa
            if (recheio2) {
                yAtual -= 11;
                const corR2 = CORES_RECHEIO[recheio2] || "#FFF8E7";
                htmlSvg += criarSvgCamada(formatoRadio, yAtual, 11, corR2, corR2, escalaPeso * 0.98);

                yAtual -= 25;
                htmlSvg += criarSvgCamada(formatoRadio, yAtual, 25, corMassa.frente, corMassa.topo, escalaPeso);
            }

            // Decoração no topo e laterais
            const alturaTotal = 260 - yAtual;
            const larguraDecor = (formatoRadio === "Retangular" ? 210 : formatoRadio === "Quadrado" ? 176 : 184) * escalaPeso;
            const xEsq = 180 - larguraDecor / 2;
            const xDir = 180 + larguraDecor / 2;

            if (estiloDecoracao === "vintage") {
                // Cobertura espatulada + lacinhos vintage nas laterais
                htmlSvg += criarSvgCamada(formatoRadio, yAtual - 2, alturaTotal + 2, "#F7EFE2", "#FFF9F0", escalaPeso * 1.02);
                htmlSvg += `
                    <g class="camada-animada">
                        <path d="M ${xEsq + 22} ${yAtual + 24} C ${xEsq + 8} ${yAtual + 14}, ${xEsq + 8} ${yAtual + 34}, ${xEsq + 22} ${yAtual + 24} C ${xEsq + 36} ${yAtual + 14}, ${xEsq + 36} ${yAtual + 34}, ${xEsq + 22} ${yAtual + 24}" fill="#C19746" />
                        <path d="M ${xDir - 22} ${yAtual + 24} C ${xDir - 36} ${yAtual + 14}, ${xDir - 36} ${yAtual + 34}, ${xDir - 22} ${yAtual + 24} C ${xDir - 8} ${yAtual + 14}, ${xDir - 8} ${yAtual + 34}, ${xDir - 22} ${yAtual + 24}" fill="#C19746" />
                        <circle cx="150" cy="${yAtual - 3}" r="6" fill="#C19746" />
                        <circle cx="180" cy="${yAtual - 5}" r="6" fill="#C19746" />
                        <circle cx="210" cy="${yAtual - 3}" r="6" fill="#C19746" />
                    </g>
                `;
            } else if (estiloDecoracao === "topo") {
                // Cobertura lisa + palitos e plaquinhas no topo
                htmlSvg += criarSvgCamada(formatoRadio, yAtual - 2, alturaTotal + 2, "#F4F1EB", "#FFFFFF", escalaPeso * 1.02);
                htmlSvg += `
                    <g class="camada-animada">
                        <line x1="158" y1="${yAtual - 2}" x2="152" y2="${yAtual - 48}" stroke="#563F2D" stroke-width="3" />
                        <rect x="122" y="${yAtual - 72}" width="62" height="28" rx="8" fill="#C19746" />
                        <text x="153" y="${yAtual - 54}" text-anchor="middle" fill="#F4F1EB" font-size="10" font-weight="bold">Parabéns!</text>

                        <line x1="205" y1="${yAtual - 2}" x2="212" y2="${yAtual - 38}" stroke="#563F2D" stroke-width="3" />
                        <circle cx="214" cy="${yAtual - 46}" r="12" fill="#909B7E" />
                    </g>
                `;
            } else if (estiloDecoracao === "naked") {
                // Naked cake: discos aparentes + frutas vermelhas e folhinhas no topo
                htmlSvg += `
                    <g class="camada-animada">
                        <circle cx="155" cy="${yAtual - 4}" r="9" fill="#C92A3E" />
                        <circle cx="174" cy="${yAtual - 6}" r="10" fill="#B01E31" />
                        <circle cx="195" cy="${yAtual - 4}" r="9" fill="#C92A3E" />
                        <circle cx="183" cy="${yAtual - 13}" r="7" fill="#3F492E" />
                        <ellipse cx="164" cy="${yAtual - 11}" rx="8" ry="4" transform="rotate(-20 164 ${yAtual - 11})" fill="#909B7E" />
                    </g>
                `;
            } else if (estiloDecoracao === "ganache") {
                // Cobertura de chocolate com granulados coloridos/dourados
                htmlSvg += criarSvgCamada(formatoRadio, yAtual - 2, alturaTotal + 2, "#4A2C1D", "#5E3926", escalaPeso * 1.02);
                htmlSvg += `
                    <g class="camada-animada">
                        <rect x="148" y="${yAtual - 4}" width="8" height="3" rx="1.5" fill="#C19746" />
                        <rect x="172" y="${yAtual - 6}" width="8" height="3" rx="1.5" fill="#F4F1EB" />
                        <rect x="196" y="${yAtual - 3}" width="8" height="3" rx="1.5" fill="#C19746" />
                        <rect x="162" y="${yAtual + 2}" width="8" height="3" rx="1.5" fill="#909B7E" />
                    </g>
                `;
            }

            camadasBoloSvg.innerHTML = htmlSvg;
        }

        // Atualiza resumo textual ao vivo
        if (resumoBoloLive) {
            const formatoTexto = obterValorComOutro(formatoRadio, "formato-outro");
            const massaTexto = massa ? obterValorComOutro(massa, "massa-outro") : "A escolher";
            const r1Texto = recheio1 ? obterValorComOutro(recheio1, "recheio1-outro") : "—";
            const r2Texto = recheio2 ? obterValorComOutro(recheio2, "recheio2-outro") : "—";

            resumoBoloLive.innerHTML = `
                <strong>Resumo atual:</strong> ${formatoTexto} • ${pesoAtual.toFixed(1).replace(".", ",")} kg<br>
                <strong>Massa:</strong> ${massaTexto}<br>
                <strong>Recheios:</strong> ${r1Texto} e ${r2Texto}
            `;
        }
    };

    if (formBolo) {
        formBolo.addEventListener("change", renderizarBolo);
        formBolo.addEventListener("input", renderizarBolo);
        renderizarBolo();

        formBolo.addEventListener("submit", (e) => {
            e.preventDefault();

            const formatoRadio = formBolo.querySelector('input[name="formato"]:checked')?.value || "Redondo";
            const formato = obterValorComOutro(formatoRadio, "formato-outro");
            const peso = `${pesoAtual.toFixed(1).replace(".", ",")} kg`;
            const massaVal = document.getElementById("massa")?.value || "";
            const massa = massaVal ? obterValorComOutro(massaVal, "massa-outro") : "A escolher";
            const r1Val = document.getElementById("recheio1")?.value || "";
            const recheio1 = r1Val ? obterValorComOutro(r1Val, "recheio1-outro") : "A escolher";
            const r2Val = document.getElementById("recheio2")?.value || "";
            const recheio2 = r2Val ? obterValorComOutro(r2Val, "recheio2-outro") : "Nenhum";
            const estiloSelect = document.getElementById("estilo-decoracao");
            const estiloNome = estiloSelect?.options[estiloSelect.selectedIndex]?.text || "";
            const decoracao = document.getElementById("decoracao")?.value.trim() || "Não informado";
            const observacoes = document.getElementById("observacoes")?.value.trim() || "Nenhuma";

            const mensagem = [
                "Olá, Baldoino Doces! Gostaria de solicitar um orçamento de bolo personalizado:",
                `• Formato: ${formato}`,
                `• Tamanho/Peso: ${peso}`,
                `• Massa: ${massa}`,
                `• 1º Recheio: ${recheio1}`,
                `• 2º Recheio: ${recheio2}`,
                `• Estilo visual: ${estiloNome}`,
                `• Detalhes da decoração: ${decoracao}`,
                `• Observações: ${observacoes}`
            ].join("\n");

            const telefoneWhatsApp = "5511999999999";
            const url = `https://wa.me/${telefoneWhatsApp}?text=${encodeURIComponent(mensagem)}`;
            window.open(url, "_blank", "noopener,noreferrer");
        });
    }

    /* ============================================================
       9. MOVIMENTO SUAVE NO SCROLL (PÁGINA 3SOBRE)
       ============================================================ */
    const elementosFlutuantes = document.querySelectorAll(
        ".historia-foto-destaque, .historia-selo, .cta-lateral"
    );

    if (elementosFlutuantes.length > 0) {
        let agendado = false;

        const atualizarFlutuacao = () => {
            const alturaJanela = window.innerHeight;

            elementosFlutuantes.forEach((el, indice) => {
                const rect = el.getBoundingClientRect();
                const centroRelativo = (rect.top + rect.height / 2 - alturaJanela / 2) / alturaJanela;
                const direcao = indice % 2 === 0 ? -1 : 1;
                const deslocamentoY = Math.max(-28, Math.min(28, centroRelativo * 36 * direcao));
                const rotacaoBase = indice === 0 ? -2 : indice === 2 ? -3 : indice === 3 ? 3 : 0;

                el.style.transform = `translateY(${deslocamentoY.toFixed(1)}px) rotate(${rotacaoBase}deg)`;
            });

            agendado = false;
        };

        const aoRolarSobre = () => {
            if (!agendado) {
                agendado = true;
                requestAnimationFrame(atualizarFlutuacao);
            }
        };

        window.addEventListener("scroll", aoRolarSobre, { passive: true });
        window.addEventListener("resize", aoRolarSobre);
        atualizarFlutuacao();
    }

    /* ============================================================
       10. VERIFICADOR DE ÁREA DE ATENDIMENTO (PÁGINA 4LOCALIZACAO)
       ============================================================ */
    const btnVerificarRegiao = document.getElementById("btn-verificar-regiao");
    const verificadorCepBox = document.getElementById("verificador-cep-box");
    const formVerificarRegiao = document.getElementById("form-verificar-regiao");
    const resultadoRegiao = document.getElementById("resultado-regiao");

    if (btnVerificarRegiao && verificadorCepBox) {
        btnVerificarRegiao.addEventListener("click", () => {
            const aberto = btnVerificarRegiao.getAttribute("aria-expanded") === "true";
            btnVerificarRegiao.setAttribute("aria-expanded", String(!aberto));
            verificadorCepBox.hidden = aberto;

            if (!aberto) {
                document.getElementById("input-cep")?.focus();
            }
        });
    }

    if (formVerificarRegiao && resultadoRegiao) {
        formVerificarRegiao.addEventListener("submit", (e) => {
            e.preventDefault();
            const valor = document.getElementById("input-cep")?.value.trim() || "";
            const apenasNumeros = valor.replace(/\D/g, "");

            if (!valor) {
                resultadoRegiao.textContent = "Por favor, informe um CEP ou bairro para consultar.";
                return;
            }

            // Verifica CEPs da cidade de São Paulo (faixa 01000-000 a 05999-999 e 08000-000 a 08499-999)
            if (apenasNumeros.length === 8) {
                const prefixo = parseInt(apenasNumeros.slice(0, 5), 10);
                const atendeSP =
                    (prefixo >= 1000 && prefixo <= 5999) ||
                    (prefixo >= 8000 && prefixo <= 8499);

                if (atendeSP) {
                    resultadoRegiao.textContent =
                        "Atendemos a sua região em São Paulo/SP! Consulte a taxa e o horário pelo WhatsApp.";
                } else {
                    resultadoRegiao.textContent =
                        "Esse CEP parece estar fora da área padrão de entrega, mas você pode agendar retirada ou consultar frete especial pelo WhatsApp.";
                }
            } else {
                resultadoRegiao.textContent =
                    `Realizamos entregas em São Paulo/SP (incluindo ${valor}) e retirada agendada. Fale conosco no WhatsApp para confirmar o frete!`;
            }
        });
    }

    /* ============================================================
       11. FILTRO E ACORDEÃO DE PERGUNTAS (PÁGINA 5FAQ)
       ============================================================ */
    const botoesFiltroFaq = document.querySelectorAll(".filtro-faq-btn");
    const itensPergunta = document.querySelectorAll(".pergunta");

    if (botoesFiltroFaq.length > 0 && itensPergunta.length > 0) {
        botoesFiltroFaq.forEach((botao) => {
            botao.addEventListener("click", () => {
                const categoria = botao.dataset.categoria;

                botoesFiltroFaq.forEach((btn) => btn.classList.remove("filtro-ativo"));
                botao.classList.add("filtro-ativo");

                itensPergunta.forEach((item) => {
                    const corresponde = categoria === "geral" || item.dataset.categoria === categoria;
                    item.hidden = !corresponde;
                });
            });
        });
    }

    const cabecalhosPergunta = document.querySelectorAll(".pergunta-cabecalho");

    if (cabecalhosPergunta.length > 0) {
        cabecalhosPergunta.forEach((cabecalho) => {
            cabecalho.addEventListener("click", () => {
                const item = cabecalho.closest(".pergunta");
                const resposta = item?.querySelector(".resposta-pergunta");
                if (!item || !resposta) return;

                const estaAberta = cabecalho.getAttribute("aria-expanded") === "true";
                cabecalho.setAttribute("aria-expanded", String(!estaAberta));
                resposta.hidden = estaAberta;
                item.classList.toggle("aberta", !estaAberta);
            });
        });
    }

    /* ============================================================
       12. FORMULÁRIO DE CONTATO (PÁGINA 6CONTATOS)
       ============================================================ */
    const contatoForm = document.getElementById("contato-form");
    const statusContato = document.getElementById("status-contato");

    if (contatoForm && statusContato) {
        contatoForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const nome = document.getElementById("nome")?.value.trim() || "";
            const telefone = document.getElementById("telefone-contato")?.value.trim() || "";
            const preferencia = document.getElementById("faq-preferencia")?.value || "whatsapp";
            const assunto = document.getElementById("assunto")?.value || "outros";
            const mensagem = document.getElementById("faq-mensagem")?.value.trim() || "";

            const registroContato = {
                nome,
                telefone,
                preferencia,
                assunto,
                mensagem,
                dataEnvio: new Date().toISOString()
            };

            const mensagensSalvas = JSON.parse(localStorage.getItem("baldoino_contatos") || "[]");
            mensagensSalvas.push(registroContato);
            localStorage.setItem("baldoino_contatos", JSON.stringify(mensagensSalvas));

            statusContato.textContent =
                "Mensagem registrada! Se preferir agilidade, você também pode enviar direto no WhatsApp.";
            contatoForm.reset();
        });
    }
# Consultoria Técnica e Pedagógica — GPT (Modo 2)

Este arquivo registra as consultas pontuais feitas ao OpenAI Codex CLI (`gpt-6.2-sol`) no **Modo 2 de colaboração (Co-Design Pontual)**, mantendo o parecer técnico versionado no repositório para não repetir perguntas nem consumir cota desnecessariamente.

---

## Consulta #1 — Laboratório Extra de Formas Diferenciais (Tradição MTW & Tristan Needham)

- **Data:** 2026-12-06
- **Modelo e modo:** `gpt-6.2-sol` (`model_reasoning_effort = "medium"`, sandbox `read-only`)
- **Contexto enviado:** Resumo enxuto de 3 widgets planejados para um módulo marcado como `extra: true` (independente das aulas principais do curso):
  1. 1-formas como pilhas de lâminas orientadas vs. vetores;
  2. Produto exterior ($\alpha \wedge \beta$) e colmeia 3D de 2-formas;
  3. Derivada exterior ($d\omega$) e cancelamento microscópico no Teorema de Stokes.

### Parecer Original do GPT

#### 1. Armadilhas matemáticas e visuais a evitar
- **1-formas:** Para $\omega = df$, usar níveis igualmente espaçados **em $f$** e marcar o sentido em que $f$ cresce. Para $\omega = \frac{1}{2}(-y\,dx + x\,dy)$, desenhar **pilhas locais**: em cada ponto $p$, congelar os coeficientes e mostrar pequenos segmentos de $\omega_p(\Delta x, \Delta y) = k\,\Delta$, deixando lacunas entre as pilhas. Costurá-las em níveis globais sugeriria falsamente a existência de um potencial $f$ com $df = \omega$.
- **Contagem de travessias:** Uma pilha discreta dá contagem quantizada, enquanto a integral inclui frações de intervalo nas pontas. Uma tangência sem troca de lado contribui zero. No esticamento de coordenada, transformar a curva e os coeficientes da forma juntos. **Evitar setas perpendiculares às lâminas** (que sugerem uma métrica) — usar marcas `-` e `+` nos lados da lâmina para indicar o sentido positivo.
- **2-formas e Stokes:** Usar tubos retos para o preset de formas constantes. O sinal de uma travessia depende da orientação da superfície. Na malha, atribuir orientação coerente às células e reutilizar a mesma integral de cada aresta interna com sinais opostos. Fixar a borda **ponto a ponto** durante a deformação e sinalizar aproximação numérica quando aplicável (conferindo convergência com $N$).

#### 2. Micro-desafio "Experimente antes da fórmula"
- Mostrar dois caminhos de $(0,0)$ a $(1,1)$ pelos lados do quadrado unitário: um anda primeiro em $x$, o outro primeiro em $y$.
- Pedir que o aluno preveja se os totais coincidem, teste os dois presets (exata vs. não-exata) e inverta um dos caminhos para fechar a volta:
  - Para $d(x+y)$, ambos dão $2$ (volta fechada $= 0$).
  - Para $\frac{1}{2}(-y\,dx + x\,dy)$, dão $+\frac{1}{2}$ e $-\frac{1}{2}$ respectivamente; o primeiro caminho seguido do inverso do segundo forma uma volta anti-horária com integral $+1$.

#### 3. Presets, fórmulas e sinais visuais recomendados
- **Lâminas e vetores:** $df = d(x+y)$ e $\omega = \frac{1}{2}(-y\,dx + x\,dy)$; esticamento $u = s\,x$ ($s > 0$) mostrando $dx = du/s$ e $\dot{u} = s\dot{x}$, preservando $dx(\dot{\gamma}) = du(\dot{\gamma})/s$. No mesmo ponto, desenhar o vetor tangente como seta e o covetor como pilha de lâminas, invertendo o percurso ao selecionar $-\gamma$.
- **Produto exterior:** $\alpha = dx$ e $\beta_\theta = \cos\theta\,dx + \sin\theta\,dy$, dando $\alpha \wedge \beta_\theta = \sin\theta\,dx \wedge dy$. Desenhar o par tangente ordenado $(a, b)$ na superfície com indicação explícita da ordem, preservando a geometria física dos tubos ao trocar as pilhas e mostrando o colapso dos tubos em $\theta = 0$.
- **Stokes:** Usar $\omega = \frac{1}{2}(-y\,dx + x\,dy)$ ($d\omega = dx \wedge dy$) e o preset com termo vertical $\omega + z\,dx$ ($d\omega = dx \wedge dy + dz \wedge dx$) sobre o quadrado deformado por $r_h(u, v) = (u, v, 16h\,u(1-u)v(1-v))$, mantendo a borda fixa ponto a ponto. Exibir setas opostas nas arestas compartilhadas antes de apagá-las e inverter borda + totais ao inverter a orientação de $S$.

---

### Decisões Incorporadas no Laboratório Extra (`extra-formas-mtw`)

- [x] **Sem setas normais em 1-formas:** `OneFormPiercingWidget` usa sinais `+` / `−` nas lâminas para marcar orientação sem pressupor produto interno/métrica.
- [x] **Pilhas locais honestas para forma não-exata:** O preset $\omega = \frac{1}{2}(-y\,dx + x\,dy)$ renderiza grades de pequenas pilhas locais espaçadas (com lacunas explícitas), nunca curvas de nível globais.
- [x] **Micro-desafio dos dois caminhos no quadrado unitário:** Integrado diretamente no `OneFormPiercingWidget` com previsão antes da revelação, troca de preset e botão para fechar a volta $\gamma_A - \gamma_B$.
- [x] **Esticamento $u = s\,x$ sem métrica:** Slider de escala $s$ deformando a geometria e reescalando $dx = du/s$ simultaneamente, provando invariância visual de $\int_\gamma \omega$.
- [x] **Par tangente ordenado $(a, b)$ na colmeia 3D:** `WedgeHoneycombWidget` usa $\alpha = dx$ e $\beta_\theta = \cos\theta\,dx + \sin\theta\,dy$ com os vetores ordenados $a, b$ na superfície inclinável e troca $\alpha \wedge \beta \leftrightarrow \beta \wedge \alpha$.
- [x] **Deformação com borda fixa + preset $\omega + z\,dx$ no Stokes:** `ExteriorDerivativeStokesWidget` implementa $r_h(u, v)$ com borda fixa ponto a ponto, os dois presets ($\omega$ e $\omega + z\,dx$), alternância de cancelamento das arestas internas e inversão global de orientação de $S$.

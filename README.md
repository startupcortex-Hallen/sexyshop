# Projeto Córtex — E-commerce Barreiras Sex Shop by Universo Íntimo

Loja virtual completa (frontend + backend + Supabase + painel administrativo + fluxo de compra) inspirada na estrutura comercial de `barreirassexshop.com.br`, com identidade visual própria (vinho, preto, rosé e tons claros) e catálogo inicial baseado nos **dados reais** da vitrine de referência (67 produtos, preços, imagens, descrições, estoque e variações).

Stack: **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS + Supabase (Postgres/Auth/Storage/RLS) + InfinitePay (Checkout Integrado) + Resend/WhatsApp Cloud (opcional) + Vitest**.

---

## 1. Auditoria (Etapa 1)

- **Pasta do projeto:** estava vazia (0 arquivos). Não havia código, tabelas próprias ou integração Supabase a reaproveitar.
- **Supabase fornecido (`kybqgnghxeyahdsgzvlx`, projeto "indikey"):** já hospedava outro sistema em produção (14 tabelas públicas, 69 policies, 6 usuários no Auth, 3 buckets de Storage, trigger `bc_handle_new_user` em `auth.users`).
  - Para **não apagar, não colidir e não duplicar** estruturas, todo o e-commerce foi isolado com prefixo `store_` (28 tabelas), funções `store_*`, bucket próprio `store-products` e trigger próprio em `auth.users`. Nada do sistema existente foi alterado.
- **Referência comercial:** 14 categorias, 67 produtos únicos, vitrine com carrossel/categorias/mais vendidos/novidades, WhatsApp `(77) 99951-0020`, e-mail `universointimobrrs@gmail.com`, atuação em Barreiras (BA) desde 2017, **loja online apenas**, entrega grátis acima de R$ 200 para bairros de Barreiras, parcelamento sem juros (regra identificada: até 3x, com parcela mínima de R$ 50), trocas apenas em defeito de fabricação (art. 18 CDC).
- **Dados reais usados no seed:** nomes, preços, descrições, imagens (CDN da referência), estoque e variações (cor, sabor, aroma, textura, frase) de 67 produtos. Ofertas reais com preço "de" (Jogo Dado Duplo Sado, Egg Masturbador, Kit 4 Plugs, Cinto Ajustável, Capa Peniana 5 cm). Onde a referência não detalhava estoque por variação, o total real foi distribuído entre as opções; um produto sem estoque informado recebeu 5 unidades iniciais.

## 2. O que foi entregue

### Loja
- Homepage dinâmica (banners hero/secundários, benefícios, categorias com imagem, ofertas do dia, destaques, mais vendidos, novidades, kits, recomendados, diferenciais, newsletter) com **ordem, visibilidade, títulos e configurações editáveis no painel**.
- Catálogo (`/produtos`), categorias (`/categoria/[slug]`), busca (`/busca` + sugestões inteligentes), ofertas (`/ofertas`), kits + montagem de kit personalizado (`/kits`).
- Filtros por categoria, marca, preço e disponibilidade; ordenação por relevância, mais vendidos, menor/maior preço, novidades, melhor custo-benefício e melhor avaliados; paginação.
- Página de produto: galeria com zoom e lightbox, variações, estoque real, parcelamento, preço Pix (se configurado), compra rápida, adicionar ao carrinho, cálculo de entrega por CEP, relacionados, complementares, "frequentemente comprados juntos", avaliações verificadas com moderação, SEO/JSON-LD.
- Carrinho persistente (localStorage) com revalidação no servidor (preços, promoções, estoque, cupom), indicador de frete grátis, ajuste automático de estoque, sincronização para recuperação de carrinho abandonado.
- Checkout em 4 etapas + confirmação: identificação (visitante ou logado), endereço com ViaCEP, modalidade de entrega, pagamento, revisão e pedido. Idempotência por `checkout_token` evita pedidos duplicados.
- Página do pedido (`/pedido/[numero]?token=...`) com verificação ativa do pagamento via `payment_check` oficial e polling; notificações e textos sempre discretos (sem nomes de produtos).
- Conta do cliente (cadastro/login/recuperação de senha), pedidos, dados, favoritos, fidelidade com resgate em cupom pessoal; favoritos, comparação (até 4), histórico de visualizados; páginas institucionais (LGPD, trocas, FAQ, como comprar, entrega grátis, termos, contato).
- Idade 18+ (age gate), banner de cookies com consentimento, GA4 e Meta Pixel carregados **somente após consentimento**.
- Mobile-first: menu lateral, busca dedicada, barra inferior de navegação, drawer de carrinho, checkout curto.
- SEO: metadata por página/produto, Open Graph, canônicas, `sitemap.xml`, `robots.txt`, manifest, JSON-LD (Organization, WebSite, Product, BreadcrumbList), `next/image` otimizado, lazy loading.
- Páginas públicas usam renderização dinâmica no servidor; dados sensíveis nunca são buscados no cliente.

### Pagamentos — InfinitePay (Checkout Integrado)
Implementado conforme documentação oficial (`infinitepay.io/checkout-documentacao`):
- `POST /api/checkout` cria o pedido via RPC transacional (estoque reservado, preços/cupom/frete recalculados no banco) e gera o link em `POST https://api.checkout.infinitepay.io/links` **pelo backend**.
- Credenciais apenas em variáveis de ambiente (`INFINITEPAY_HANDLE`, `INFINITEPAY_API_KEY`, header `X-Api-Key`). Nada de chave no frontend.
- `options` (com API Key): `single_payment`, `valid_until`, `payment_methods_enabled: ["credit_card","pix"]`, `assured_installments` e `discounts.pix` (desconto Pix configurável no painel).
- O link leva **um único item com o total do pedido** ("Pedido #1001 — Barreiras Sex Shop"): garante que o valor cobrado seja exatamente o total calculado no servidor (cupom/frete) e preserva a discrição.
- Retorno do cliente: `/pedido/[numero]?token=...&order_nsu=...&transaction_nsu=...&slug=...` — a página **não libera o pedido** por parâmetros da URL; o servidor consulta `POST /payment_check` antes de confirmar.
- Webhook `POST /api/webhooks/infinitepay`: o webhook **não tem assinatura**; o handler nunca confirma pelo corpo recebido — sempre chama `payment_check` e só então executa `store_confirm_order_payment` (idempotente). Se um pedido já pago receber aviso não confirmado (ex.: estorno/cancelamento), gera alerta administrativo para revisão manual.
- `store_payments` registra cobrança, valores, parcelas, meio, `transaction_nsu`, `invoice_slug`, comprovante e payloads. Pedidos pendentes expiram e devolvem estoque automaticamente. Conciliação manual no painel usa os mesmos dados + `payment_check`.
- Arquitetura de gateway por interface (`src/lib/payment/types.ts` + registry) pronta para novos provedores.
- **Importante:** a InfinitePay não tem sandbox. Teste real mínimo é R$ 1,00 via Pix (e estorno pelo App/Conta Web). Estornos não são feitos por API; o painel registra o estorno após confirmação manual na InfinitePay.

### Entregas
- Modalidades configuráveis: entrega local (cidade fixa + valor fixo + frete grátis próprio), retirada (desativada por padrão, pois a referência informa "loja online apenas") e envio por região de CEP (faixas e preços por região, prazos mínimo/máximo).
- Frete grátis por valor (padrão da loja ou por modalidade), cupom de frete grátis, cálculo por CEP via ViaCEP, prazo estimado, instruções por modalidade. Valores iniciais são configuráveis no painel.

### Painel administrativo (`/admin`)
Dashboard com vendas do dia/mês, faturamento, ticket médio, pedidos por status, clientes, produtos, estoque baixo, carrinhos abandonados, gráfico de 7 dias, top produtos e últimos pedidos — todos calculados de dados reais (`store_dashboard_metrics`).
Módulos: Produtos (imagens com upload para o Storage, variações, estoque com livro de movimentos, preços/promoções, SEO, destaque/recomendado), Categorias, Marcas, Pedidos (status, rastreio, cancelamento com devolução de estoque, conciliação via `payment_check`), Clientes, Cupons, Promoções, Banners, Home (seções), Entregas (modalidades + regiões), Avaliações (moderação), Notificações (fila, automações, carrinhos abandonados), Auditoria e Configurações. Todas as páginas validam admin individualmente (`requireAdminPage`) e as Server Actions revalidam permissão (`assertAdmin`); operações administrativas relevantes vão para `store_audit_logs`.

### Automações
- Fila `store_notifications` com modelos: pedido criado, pagamento confirmado, novo pedido pago (admin), pedido enviado, entregue, cancelado, carrinho abandonado (somente com consentimento), estoque baixo (1x/dia por produto), nova avaliação (admin), revisão de pagamento.
- Envio por e-mail via **Resend** e WhatsApp via **WhatsApp Cloud API** quando configurados; sem provedor, as mensagens ficam como "ignoradas" e podem ser reenviadas no painel.
- Cron `GET/POST /api/cron/automations` (header `Authorization: Bearer $CRON_SECRET`): expira pedidos pendentes, gera lembretes de carrinho abandonado, alertas de estoque baixo e despacha a fila. `vercel.json` já agenda a cada 30 min.
- Atendimento WhatsApp por links `wa.me` com mensagem discreta.

### Segurança e LGPD
- RLS habilitado nas 28 tabelas; leitura pública apenas de catálogo/conteúdo ativo; dados próprios via `auth.uid()`; admin via `store_is_admin()`; escrita sensível somente por `service_role` no servidor/RPCs `SECURITY DEFINER` com `EXECUTE` revogado de `anon/authenticated`.
- Trigger impede usuário alterar o próprio `role` (testado).
- Valores, cupom, promoções, frete e estoque são sempre recalculados/validados no banco ao criar o pedido (`store_create_order`), com bloqueio de linhas (`FOR UPDATE`).
- Confirmação de pagamento só via `payment_check`; idempotente; proteção contra pedido duplicado por `checkout_token`.
- Idade 18+, política de privacidade LGPD, termos, consentimento de cookies/marketing, minimização de dados, logs de auditoria.
- Cabeçalhos de segurança (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), `noindex` em admin/checkout/pedido/conta.

---

## 3. Como rodar

```bash
npm install
npm run dev          # http://localhost:3000
# ou produção local:
npm run build && npm run start
```

O arquivo `.env.local` já está preenchido neste ambiente (não versionado). Use `.env.example` como referência para outros ambientes.

### Comandos úteis
| Comando | Função |
| --- | --- |
| `npm run db:push` | Aplica as migrations versionadas em `supabase/migrations` via Management API (usa `SUPABASE_ACCESS_TOKEN` e `NEXT_PUBLIC_SUPABASE_URL`). |
| `npm run seed:generate` | Regenera a migration `0005_seed_catalog.sql` a partir de `scripts/data/reference-products.json`. |
| `npm run admin:create -- email@x.com "SenhaForte123" "Nome"` | Cria/atualiza usuário admin (`store_profiles.role = 'admin'`). |
| `npm test` | Testes unitários (Vitest) de preços, cupons, frete, catálogo, validação e gateway InfinitePay. |
| `npm run qa:flow` | Teste real no Supabase: pedido → cupom → estoque → pagamento idempotente → cancelamento/estorno → RLS (cria e limpa dados de QA). |
| `npm run qa:http` | Testes HTTP com o servidor rodando (quote, busca, CEP/frete, newsletter, checkout 503 sem InfinitePay, cron, revisões, webhook, admin sem sessão). |
| `npm run qa:auth` | Testa login admin, RLS de usuário comum e bloqueio de escalonamento de privilégio. |
| `npm run typecheck` / `npm run lint` | Verificação de tipos e lint. |

### Migrations aplicadas
1. `0001_schema.sql` — 28 tabelas `store_*`, índices, grants.
2. `0002_functions.sql` — triggers e RPCs: `store_create_order`, `store_confirm_order_payment`, `store_cancel_order`, `store_redeem_loyalty_points`, `store_dashboard_metrics`, sincronização de estoque, rating de avaliações, criação de perfil, bloqueio de mudança de role.
3. `0003_rls.sql` — políticas RLS.
4. `0004_storage.sql` — bucket `store-products` e políticas.
5. `0005_seed_catalog.sql` — catálogo real, banners, seções da home, configurações, modalidades/regiões de entrega.
6. `0006_tune_settings.sql` — parcela mínima de R$ 50 (regra de parcelamento observada na referência).

---

## 4. O que falta para operação comercial real (credenciais/ativação)

1. **InfinitePay (obrigatório para checkout online):** no App/Conta Web, habilite *Checkout Integrado*, crie a **API Key** (`inchk_...`) e obtenha a **InfiniteTag** (sem `$`). Defina no ambiente:
   - `INFINITEPAY_HANDLE`
   - `INFINITEPAY_API_KEY`
   - `NEXT_PUBLIC_SITE_URL=https://seudominio.com.br` (HTTPS público — usado em `redirect_url` e `webhook_url`)
   Sem o handle, o checkout responde `503 PAYMENT_NOT_CONFIGURADO` e nenhum pedido órfão é criado. Sem a API Key, o link é criado sem `options` (não expira, aceita mais de um pagamento e não aplica desconto Pix) — por isso a API Key é fortemente recomendada.
2. **Webhook:** não precisa cadastrar URL na InfinitePay; ela vai em cada link (`webhook` com eventos `paid`, `settled`, `refunded`, `canceled`). O endpoint é `https://seudominio.com.br/api/webhooks/infinitepay`.
3. **E-mail transacional:** `RESEND_API_KEY` + `EMAIL_FROM` (domínio verificado no Resend). Sem isso, notificações ficam "ignoradas" no painel.
4. **WhatsApp Cloud API (opcional):** `WHATSAPP_TOKEN` + `WHATSAPP_PHONE_NUMBER_ID`. Fora da janela de 24h, a Meta exige templates aprovados; o painel mantém a fila e o botão `wa.me` cobre o atendimento manual.
5. **Cron:** `CRON_SECRET` definido (troque o valor de desenvolvimento) e agendamento de `/api/cron/automations` (o `vercel.json` já configura a cada 30 min na Vercel; em outra hospedagem, agende com o header `Authorization: Bearer $CRON_SECRET`). Também é possível executar manualmente em Admin → Notificações.
6. **Admin:** já criado `admin@barreirassexshop.com.br` com senha temporária `Cortex@Barreiras2026!`. **Altere a senha** (redefinição em `/entrar` → "Esqueci minha senha" ou Supabase Auth) ou crie outro admin com `npm run admin:create`.
7. **Dados comerciais:** preencha em Admin → Configurações: razão social, CNPJ, endereço, redes sociais, e-mail/telefone; revise os valores iniciais de frete/prazos em Admin → Entregas (os valores do seed são configurações iniciais editáveis).
8. **Imagens:** o seed usa as URLs reais do CDN da referência. Recomenda-se baixar/reupar as imagens no bucket `store-products` (Admin → Produto → Enviar imagem) para não depender de terceiros.
9. **Teste de pagamento real:** como a InfinitePay não tem sandbox, faça uma compra real de R$ 1,00 (Pix), confirme que o pedido vira "Pago" via webhook/`payment_check` e estorne pelo App se desejar. Use cupom/valor mínimo apenas para o teste.
10. **Deploy:** publique na Vercel (ou similar) com as variáveis acima. `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` são obrigatórias.

---

## 5. Observações e limites conhecidos

- **Transportadora externa:** o cálculo de frete é por regiões de CEP configuráveis (tabela `store_shipping_zones`), sem integração automática com Correios/Melhor Envio (não havia credenciais). A camada de frete é isolada (`src/lib/shipping.ts` + API), facilitando plugar um cotador real depois.
- **Estorno/cancelamento:** a API da InfinitePay não estorna; para pedidos pagos, o admin confirma que o estorno foi feito no App/Conta Web e registra o cancelamento (devolvendo estoque e cupom). Eventos de estorno/cancelamento recebidos após pagamento geram alerta de revisão, sem alterar o status automaticamente.
- **Avaliações:** somente usuários logados enviam; todas passam por moderação; o selo "Compra verificada" é calculado no servidor por pedido pago. Não há avaliações, vendas ou contadores fictícios em nenhuma tela — "Mais vendidos" usa `sales_count` real (começa em 0 e ordena por destaques/novidades como fallback).
- **Fidelidade:** desativada por padrão (configurável em Configurações: pontos por R$ 1 e valor do ponto em centavos). Quando ativa, pontos são creditados no pagamento confirmado e o resgate gera cupom pessoal de uso único (90 dias).
- **Retirada:** cadastrada como inativa, pois a referência informa "loja online apenas"; pode ser ativada no painel.
- **Next lint:** `next lint` está marcado como deprecated no Next 15.5 (aviso apenas); o comando continua funcionando.

## 6. Estrutura do projeto

```
src/
  app/                 rotas da loja, admin, APIs, auth/callback, sitemap/robots/manifest
  components/store/    componentes da loja (carrinho, checkout, produto, header/footer, etc.)
  components/admin/    componentes do painel (nav, formulários, ações, ProductForm, OrderActions)
  components/ui/       SmartImage, Stars
  lib/                 domínio: pricing, coupons, shipping, catalog, validation, payment/, auth,
                       queries, settings, notifications, automations, stores (zustand)
supabase/migrations/   migrations SQL versionadas + seed real
scripts/               apply-migrations, create-admin, generate-seed, qa-flow, qa-http, qa-auth-rls
tests/                 testes unitários (Vitest)
```

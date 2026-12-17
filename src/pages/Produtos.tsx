import { useEffect, useState } from "react";

type Product = {
  id: number;
  codigo: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
  preco_varejo: number;
  preco_atacado: number;
  preco_dropshipping: number;
  image: string;
  tamanhos: Record<string, string>;
  fornecedor: string | null;
};

const API_URL = "https://sistema-estoque-tenis-backend.onrender.com/api";

const s = {
  page:     { fontFamily: "'Segoe UI', sans-serif", color: "#071633" } as React.CSSProperties,
  title:    { fontSize: "2.2rem", fontWeight: 800, color: "#071633", marginBottom: "4px" } as React.CSSProperties,
  subtitle: { color: "#6b7280", marginBottom: "24px" } as React.CSSProperties,
  grid:     { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginBottom: "24px" } as React.CSSProperties,
  summaryCard: (color: string) => ({ backgroundColor: "#fff", borderRadius: "12px", padding: "20px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", borderLeft: `4px solid ${color}` } as React.CSSProperties),
  card:     { backgroundColor: "#fff", borderRadius: "12px", padding: "24px", boxShadow: "0 2px 10px rgba(0,0,0,0.08)", marginBottom: "24px" } as React.CSSProperties,
  toolbar:  { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap" as const, gap: "12px" } as React.CSSProperties,
  input:    { padding: "8px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px", outline: "none", width: "260px" } as React.CSSProperties,
  select:   { padding: "8px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px", outline: "none", backgroundColor: "#fff" } as React.CSSProperties, /* NOVO */
  inputFull:{ width: "100%", padding: "9px 12px", borderRadius: "8px", border: "1px solid #d1d5db", fontSize: "14px", outline: "none", boxSizing: "border-box" as const } as React.CSSProperties,
  label:    { display: "block", fontSize: "13px", fontWeight: 600, color: "#374151", marginBottom: "4px" } as React.CSSProperties,
  fg:       { marginBottom: "14px" } as React.CSSProperties,
  formRow:  { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" } as React.CSSProperties,
  btnPrimary: { backgroundColor: "#071633", color: "#fff", border: "none", borderRadius: "8px", padding: "9px 18px", cursor: "pointer", fontWeight: 600, fontSize: "14px" } as React.CSSProperties,
  btnDanger:  { backgroundColor: "#fee2e2", color: "#dc2626", border: "none", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "13px", fontWeight: 600 } as React.CSSProperties,
  btnEdit:    { backgroundColor: "#eff6ff", color: "#2563eb", border: "none", borderRadius: "6px", padding: "5px 10px", cursor: "pointer", fontSize: "13px", fontWeight: 600 } as React.CSSProperties,
  table: { width: "100%", borderCollapse: "collapse" as const, fontSize: "14px" } as React.CSSProperties,
  th: { textAlign: "left" as const, padding: "10px 12px", borderBottom: "2px solid #e5e7eb", color: "#6b7280", fontWeight: 600, fontSize: "12px", textTransform: "uppercase" as const, letterSpacing: "0.05em" } as React.CSSProperties,
  td: { padding: "12px", borderBottom: "1px solid #f3f4f6", verticalAlign: "middle" as const } as React.CSSProperties,
  overlay: { position: "fixed" as const, inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 } as React.CSSProperties,
  modal: { backgroundColor: "#fff", borderRadius: "14px", padding: "32px", width: "100%", maxWidth: "560px", maxHeight: "90vh", overflowY: "auto" as const, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" } as React.CSSProperties,
  sectionTitle: { margin: "20px 0 12px", color: "#071633", fontSize: "1.05rem", fontWeight: 700 } as React.CSSProperties,
  tamanhosGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(90px, 1fr))", gap: "12px", marginBottom: "16px" } as React.CSSProperties,
};

function fmt(v: number) {
  return Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
}

const CATEGORIAS: string[] = ["Tênis", "Tênis infantil", "Chinelo", "Chinelo infantil", "Sandália infantil", "Óculos", "Boné", "Bermuda", "Camiseta", "Calça", "Acessório", "Roupa"];
const GRADE_TENIS: string[] = ["34","35","36","37","38","39","40","41","42","43","44","45","46","47","48"];
const GRADE_CHINELO: string[] = [
  "33/34","35/36","37/38","39/40","41/42","43/44",
  "34/35","36/37","38/39","40/41","42/43","44/45",
];
const GRADE_TENIS_INF: string[] = ["13","14","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","30","31","32","33","34"];
const GRADE_SAND_INF: string[] = ["25/26","27/28","29/30","31/32","33/34","35/36"];
const GRADE_CHINELO_INF: string[] = ["16/17","18/19","20/21","22/23","24/25","26/27","28/29","30/31","32/33","34/35","36/37","38/39","40/41","42/43","44/45"];
const GRADE_ROUPA: string[] = ["P","M","G","GG","XG","G1","G2","G3","G4"];
const GRADE_UNICO: string[] = ["UN"];
const GRADES_POR_CATEGORIA: Record<string, string[]> = {
  "tênis": GRADE_TENIS, "tenis": GRADE_TENIS,
  "calça": GRADE_TENIS, "calca": GRADE_TENIS,
  "chinelo": GRADE_CHINELO,
  "tênis infantil": GRADE_TENIS_INF, "tenis infantil": GRADE_TENIS_INF,
  "sandália infantil": GRADE_SAND_INF, "sandalia infantil": GRADE_SAND_INF,
  "chinelo infantil": GRADE_CHINELO_INF,
  "camiseta": GRADE_ROUPA, "bermuda": GRADE_ROUPA, "roupa": GRADE_ROUPA,
  "óculos": GRADE_UNICO, "oculos": GRADE_UNICO,
  "boné": GRADE_UNICO, "bone": GRADE_UNICO,
  "acessório": GRADE_UNICO, "acessorio": GRADE_UNICO,
};
function gradeDaCategoria(categoria: string): string[] {
  const cat = (categoria || "").toLowerCase().trim();
  return GRADES_POR_CATEGORIA[cat] || GRADE_TENIS;
}
// Mescla a grade da categoria com os tamanhos que o produto ja tem salvos.
// Garante que as faixas/numeros da grade aparecam (vazios), sem perder nada existente.
function mesclarGrade(categoria: string, existentes: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  gradeDaCategoria(categoria).forEach(k => { out[k] = ""; });
  Object.entries(existentes || {}).forEach(([k, v]) => { out[k] = v == null ? "" : String(v); });
  return out;
}

function calcularTotal(tamanhos: Record<string, string>) {
  return Object.values(tamanhos).reduce((acc, v) => acc + (Number(v) || 0), 0);
}

/* NOVO: ordena tamanhos — numeros primeiro (34,35..), depois faixas (38/39), depois letras/UN */
function ordenarTamanhos(a: string, b: string) {
  const parse = (t: string): [number, number] => {
    if (/^[0-9]+$/.test(t)) return [0, Number(t)];          // numero puro
    const m = t.match(/^([0-9]+)\//);                        // faixa "38/39"
    if (m) return [1, Number(m[1])];
    return [2, Number.POSITIVE_INFINITY];                   // P, M, UN...
  };
  const [ra, na] = parse(a);
  const [rb, nb] = parse(b);
  if (ra !== rb) return ra - rb;
  if (na !== nb) return na - nb;
  return a.localeCompare(b);
}

export default function Produtos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [busca, setBusca]       = useState("");
  const [filtroTamanho, setFiltroTamanho]       = useState("");                        /* NOVO */
  const [filtroEstoqueTam, setFiltroEstoqueTam] = useState<"todos" | "com">("todos");  /* NOVO */
  const [loading, setLoading]   = useState(true);

  const [editando, setEditando]         = useState<Product | null>(null);
  const [formName, setFormName]         = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formPrice, setFormPrice]       = useState("");
  const [formVarejo, setFormVarejo]     = useState("");
  const [formAtacado, setFormAtacado]   = useState("");
  const [formDrop, setFormDrop]         = useState("");
  const [formImage, setFormImage]       = useState("");
  const [formTamanhos, setFormTamanhos] = useState<Record<string, string>>({});
  const [salvando, setSalvando]         = useState(false);

  useEffect(() => { carregarProdutos(); }, []);

  async function carregarProdutos() {
    try {
      setLoading(true);
      const res  = await fetch(`${API_URL}/products/`);
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setProducts(data.data || []);
    } catch (e: any) {
      alert(e.message || "Erro ao carregar produtos.");
    } finally {
      setLoading(false);
    }
  }

  async function excluirProduto(id: number) {
    if (!confirm("Deseja excluir este produto?")) return;
    try {
      const res  = await fetch(`${API_URL}/products/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (e: any) {
      alert(e.message || "Erro ao excluir produto.");
    }
  }

  function abrirEdicao(p: Product) {
    setEditando(p);
    setFormName(p.name);
    setFormCategory(p.category);
    setFormPrice(p.price > 0 ? String(p.price) : "");
    setFormVarejo(p.preco_varejo > 0 ? String(p.preco_varejo) : "");
    setFormAtacado(p.preco_atacado > 0 ? String(p.preco_atacado) : "");
    setFormDrop(p.preco_dropshipping > 0 ? String(p.preco_dropshipping) : "");
    setFormImage(p.image || "");
    // Carregar tamanhos existentes + garantir a grade da categoria (faixas p/ chinelo)
    setFormTamanhos(mesclarGrade(p.category, p.tamanhos || {}));
  }

  function fecharModal() {
    setEditando(null);
    setFormTamanhos({});
  }

  async function salvarEdicao() {
    if (!editando) return;
    if (!formName.trim()) { alert("Nome e obrigatorio."); return; }
    setSalvando(true);
    try {
      const totalQty = calcularTotal(formTamanhos);
      const res = await fetch(`${API_URL}/products/${editando.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:               formName.trim(),
          category:           formCategory.trim(),
          quantity:           totalQty,
          price:              Number(formPrice) || 0,
          preco_varejo:       Number(formVarejo) || 0,
          preco_atacado:      Number(formAtacado) || 0,
          preco_dropshipping: Number(formDrop) || 0,
          image:              formImage.trim(),
          tamanhos:           formTamanhos,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      await carregarProdutos();
      fecharModal();
    } catch (e: any) {
      alert(e.message || "Erro ao salvar.");
    } finally {
      setSalvando(false);
    }
  }

  /* NOVO: lista de tamanhos existentes no catalogo, para o dropdown */
  const tamanhosDisponiveis = Array.from(
    new Set(products.flatMap(p => Object.keys(p.tamanhos || {})))
  ).sort(ordenarTamanhos);

  const produtosFiltrados = products.filter(p => {
    const texto = busca.toLowerCase();
    const casaBusca =
      p.name.toLowerCase().includes(texto) ||
      p.category?.toLowerCase().includes(texto) ||
      p.codigo?.toLowerCase().includes(texto);
    if (!casaBusca) return false;

    /* NOVO: filtro por tamanho + escopo de estoque */
    if (filtroTamanho) {
      const qtd = p.tamanhos?.[filtroTamanho];
      if (qtd === undefined) return false;                              // produto nao tem esse tamanho
      if (filtroEstoqueTam === "com" && Number(qtd) <= 0) return false; // sem estoque nesse tamanho
    }
    return true;
  });

  const totalProdutos  = products.length;
  const semEstoque     = products.filter(p => p.quantity === 0).length;
  const estoqueMinimo  = products.filter(p => p.quantity > 0 && p.quantity < 10).length;
  const totalEmEstoque = products.reduce((a, p) => a + p.quantity, 0);

  return (
    <div style={s.page}>
      <h1 style={s.title}>Produtos</h1>
      <p style={s.subtitle}>Gerencie o catalogo de tenis do estoque.</p>

      <div style={s.grid}>
        <div style={s.summaryCard("#071633")}>
          <p style={{ margin: 0, fontSize: "13px", color: "#6b7280", fontWeight: 600 }}>Total de Produtos</p>
          <h2 style={{ margin: "4px 0 0", fontSize: "2rem", fontWeight: 800 }}>{totalProdutos}</h2>
        </div>
        <div style={s.summaryCard("#16a34a")}>
          <p style={{ margin: 0, fontSize: "13px", color: "#6b7280", fontWeight: 600 }}>Total em Estoque</p>
          <h2 style={{ margin: "4px 0 0", fontSize: "2rem", fontWeight: 800 }}>{totalEmEstoque}</h2>
        </div>
        <div style={s.summaryCard("#f59e0b")}>
          <p style={{ margin: 0, fontSize: "13px", color: "#6b7280", fontWeight: 600 }}>Estoque Baixo</p>
          <h2 style={{ margin: "4px 0 0", fontSize: "2rem", fontWeight: 800, color: "#f59e0b" }}>{estoqueMinimo}</h2>
        </div>
        <div style={s.summaryCard("#dc2626")}>
          <p style={{ margin: 0, fontSize: "13px", color: "#6b7280", fontWeight: 600 }}>Sem Estoque</p>
          <h2 style={{ margin: "4px 0 0", fontSize: "2rem", fontWeight: 800, color: "#dc2626" }}>{semEstoque}</h2>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.toolbar}>
          <h2 style={{ margin: 0, color: "#071633" }}>Lista de Produtos</h2>

          {/* NOVO: busca + filtro de tamanho + escopo de estoque */}
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" as const, alignItems: "center" }}>
            <input
              style={s.input}
              placeholder="Buscar por nome, categoria, codigo..."
              value={busca}
              onChange={e => setBusca(e.target.value)}
            />
            <select
              style={s.select}
              value={filtroTamanho}
              onChange={e => setFiltroTamanho(e.target.value)}
            >
              <option value="">Todos os tamanhos</option>
              {tamanhosDisponiveis.map(t => (
                <option key={t} value={t}>{/^[0-9]+$/.test(t) ? `Nr ${t}` : t}</option>
              ))}
            </select>
            <select
              style={s.select}
              value={filtroEstoqueTam}
              onChange={e => setFiltroEstoqueTam(e.target.value as "todos" | "com")}
              disabled={!filtroTamanho}
              title={!filtroTamanho ? "Escolha um tamanho primeiro" : ""}
            >
              <option value="todos">Todos os produtos</option>
              <option value="com">Com estoque (&gt;0)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p style={{ textAlign: "center", color: "#6b7280", padding: "32px" }}>Carregando...</p>
        ) : produtosFiltrados.length === 0 ? (
          <p style={{ textAlign: "center", color: "#6b7280", padding: "32px" }}>
            {(busca || filtroTamanho) ? "Nenhum produto encontrado." : "Nenhum produto cadastrado."}
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={s.table}>
              <thead>
                <tr>
                  <th style={s.th}>Produto</th>
                  <th style={s.th}>Codigo</th>
                  <th style={s.th}>Categoria</th>
                  <th style={s.th}>Custo</th>
                  <th style={{ ...s.th, color: "#7c3aed" }}>Drop</th>
                  <th style={{ ...s.th, color: "#b45309" }}>Atacado</th>
                  <th style={{ ...s.th, color: "#16a34a" }}>Varejo</th>
                  <th style={s.th}>Tamanhos</th>
                  <th style={s.th}>Estoque</th>
                  <th style={s.th}>Acoes</th>
                </tr>
              </thead>
              <tbody>
                {produtosFiltrados.map(p => {
                  const tamanhos = Object.entries(p.tamanhos || {}).filter(([, q]) => Number(q) > 0);
                  const estoqueStatus = p.quantity === 0
                    ? { cor: "#dc2626", bg: "#fee2e2", texto: "Sem estoque" }
                    : p.quantity < 10
                    ? { cor: "#d97706", bg: "#fef3c7", texto: `${p.quantity} un.` }
                    : { cor: "#16a34a", bg: "#dcfce7", texto: `${p.quantity} un.` };

                  return (
                    <tr key={p.id}
                      onMouseEnter={e => (e.currentTarget.style.backgroundColor = "#f9fafb")}
                      onMouseLeave={e => (e.currentTarget.style.backgroundColor = "transparent")}
                      style={{ transition: "background 0.15s" }}
                    >
                      <td style={s.td}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          {p.image ? (
                            <img src={p.image} alt={p.name}
                              style={{ width: "44px", height: "44px", objectFit: "cover", borderRadius: "8px", border: "1px solid #e5e7eb" }}
                              onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                            />
                          ) : (
                            <div style={{ width: "44px", height: "44px", borderRadius: "8px", backgroundColor: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "20px" }}>
                              👟
                            </div>
                          )}
                          <strong style={{ fontSize: "14px" }}>{p.name}</strong>
                        </div>
                      </td>

                      <td style={s.td}>
                        <span style={{ fontFamily: "monospace", fontSize: "13px", backgroundColor: "#f3f4f6", padding: "2px 8px", borderRadius: "4px" }}>
                          {p.codigo || "-"}
                        </span>
                      </td>

                      <td style={s.td}>{p.category || "-"}</td>

                      <td style={s.td}>
                        <span style={{ fontSize: "13px", color: "#374151" }}>R$ {fmt(p.price)}</span>
                      </td>

                      <td style={s.td}>
                        <span style={{ fontSize: "13px", color: "#7c3aed" }}>R$ {fmt(p.preco_dropshipping)}</span>
                      </td>

                      <td style={s.td}>
                        <span style={{ fontSize: "13px", color: "#b45309" }}>R$ {fmt(p.preco_atacado)}</span>
                      </td>

                      <td style={s.td}>
                        <span style={{ fontSize: "13px", fontWeight: 600, color: "#16a34a" }}>R$ {fmt(p.preco_varejo)}</span>
                      </td>

                      <td style={s.td}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", maxWidth: "200px" }}>
                          {tamanhos.length > 0 ? tamanhos.map(([t, q]) => (
                            <span key={t} style={{ padding: "2px 7px", borderRadius: "4px", fontSize: "11px", fontWeight: 600, backgroundColor: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe" }}>
                              {t}
                            </span>
                          )) : (
                            <span style={{ color: "#dc2626", fontSize: "12px" }}>Sem estoque</span>
                          )}
                        </div>
                      </td>

                      <td style={s.td}>
                        <span style={{ display: "inline-block", padding: "4px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 600, backgroundColor: estoqueStatus.bg, color: estoqueStatus.cor }}>
                          {estoqueStatus.texto}
                        </span>
                      </td>

                      <td style={s.td}>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button style={s.btnEdit} onClick={() => abrirEdicao(p)}>Editar</button>
                          <button style={s.btnDanger} onClick={() => excluirProduto(p.id)}>Excluir</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editando && (
        <div style={s.overlay} onClick={fecharModal}>
          <div style={s.modal} onClick={e => e.stopPropagation()}>
            <h2 style={{ margin: "0 0 20px", color: "#071633" }}>Editar Produto</h2>

            <div style={s.fg}>
              <label style={s.label}>Nome do Produto *</label>
              <input style={s.inputFull} value={formName} onChange={e => setFormName(e.target.value)} />
            </div>

            <div style={s.fg}>
              <label style={s.label}>Categoria</label>
              <select style={s.inputFull} value={formCategory} onChange={e => { const nova = e.target.value; setFormCategory(nova); setFormTamanhos(prev => mesclarGrade(nova, prev)); }}>
                <option value="">Selecione a categoria...</option>
                {CATEGORIAS.map(cat => (<option key={cat} value={cat}>{cat}</option>))}
                {formCategory && !CATEGORIAS.includes(formCategory) && (<option value={formCategory}>{formCategory}</option>)}
              </select>
            </div>

            <div style={{ ...s.fg, ...s.formRow }}>
              <div>
                <label style={s.label}>Custo (R$)</label>
                <input style={s.inputFull} type="number" step="0.01" min="0" value={formPrice} onChange={e => setFormPrice(e.target.value)} />
              </div>
              <div>
                <label style={{ ...s.label, color: "#7c3aed" }}>Drop (R$)</label>
                <input style={s.inputFull} type="number" step="0.01" min="0" value={formDrop} onChange={e => setFormDrop(e.target.value)} />
              </div>
            </div>

            <div style={{ ...s.fg, ...s.formRow }}>
              <div>
                <label style={{ ...s.label, color: "#b45309" }}>Atacado (R$)</label>
                <input style={s.inputFull} type="number" step="0.01" min="0" value={formAtacado} onChange={e => setFormAtacado(e.target.value)} />
              </div>
              <div>
                <label style={{ ...s.label, color: "#16a34a" }}>Varejo (R$)</label>
                <input style={s.inputFull} type="number" step="0.01" min="0" value={formVarejo} onChange={e => setFormVarejo(e.target.value)} />
              </div>
            </div>

            <div style={s.fg}>
              <label style={s.label}>URL da Imagem</label>
              <input style={s.inputFull} value={formImage} onChange={e => setFormImage(e.target.value)} placeholder="https://..." />
            </div>

            {Object.keys(formTamanhos).length > 0 && (
              <>
                <p style={s.sectionTitle}>Numeros Disponiveis</p>
                <div style={s.tamanhosGrid}>
                  {Object.keys(formTamanhos).map(tamanho => (
                    <div key={tamanho}>
                      <label style={s.label}>{/^[0-9]+$/.test(tamanho) ? `Nr ${tamanho}` : tamanho}</label>
                      <input
                        style={s.inputFull}
                        type="number"
                        min="0"
                        value={formTamanhos[tamanho]}
                        onChange={e => setFormTamanhos(prev => ({ ...prev, [tamanho]: e.target.value }))}
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>

                <div style={s.fg}>
                  <label style={s.label}>Quantidade Total</label>
                  <input
                    style={{ ...s.inputFull, backgroundColor: "#f9fafb" }}
                    value={calcularTotal(formTamanhos)}
                    readOnly
                  />
                </div>
              </>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "8px" }}>
              <button onClick={fecharModal} style={{ ...s.btnPrimary, backgroundColor: "#f3f4f6", color: "#374151" }}>
                Cancelar
              </button>
              <button style={s.btnPrimary} onClick={salvarEdicao} disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar Alteracoes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
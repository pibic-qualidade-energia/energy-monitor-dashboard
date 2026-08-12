import Link from "next/link";

const pageStyle = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  padding: 24,
  textAlign: "center",
} as const;

export default function NotFound() {
  return (
    <main style={pageStyle}>
      <div>
        <strong style={{ fontSize: 84, color: "#d8e6fb" }}>404</strong>
        <h1>Página não encontrada</h1>
        <p style={{ color: "#657188" }}>O endereço acessado não existe ou foi movido.</p>
        <Link href="/dashboard">Ir para o dashboard</Link>
      </div>
    </main>
  );
}
